import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkoutSchema } from "@/lib/validators";

function generateOrderNumber() {
  return `ORD-${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 90 + 10)}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid checkout data." }, { status: 400 });
    }

    const products = await db.product.findMany({
      where: { id: { in: parsed.data.items.map((item) => item.productId) } },
    });

    if (products.length !== parsed.data.items.length) {
      return NextResponse.json({ error: "Some products are unavailable." }, { status: 400 });
    }

    const itemMap = new Map(parsed.data.items.map((item) => [item.productId, item.quantity]));

    for (const product of products) {
      const quantity = itemMap.get(product.id) || 0;
      if (quantity < 1 || product.stock < quantity) {
        return NextResponse.json(
          { error: `${product.name} has insufficient stock.` },
          { status: 400 },
        );
      }
    }

    const subtotal = products.reduce((sum, product) => {
      const quantity = itemMap.get(product.id) || 0;
      return sum + product.price * quantity;
    }, 0);

    const order = await db.$transaction(async (tx) => {
      for (const product of products) {
        const quantity = itemMap.get(product.id) || 0;
        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: quantity } },
        });
      }

      return tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          customerName: parsed.data.customerName,
          phone: parsed.data.phone,
          email: parsed.data.email || null,
          addressLine1: parsed.data.addressLine1,
          addressLine2: parsed.data.addressLine2 || null,
          city: parsed.data.city,
          state: parsed.data.state,
          postalCode: parsed.data.postalCode,
          country: parsed.data.country,
          paymentMethod: "Cash on Delivery",
          subtotal,
          total: subtotal,
          items: {
            create: products.map((product) => {
              const quantity = itemMap.get(product.id) || 0;
              return {
                productId: product.id,
                quantity,
                unitPrice: product.price,
                lineTotal: product.price * quantity,
              };
            }),
          },
        },
      });
    });

    return NextResponse.json({ orderNumber: order.orderNumber });
  } catch {
    return NextResponse.json({ error: "Unable to place order right now." }, { status: 500 });
  }
}
