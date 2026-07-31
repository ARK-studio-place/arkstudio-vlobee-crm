import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ids = (searchParams.get("ids") || "")
    .split(",")
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isInteger(value) && value > 0);

  if (ids.length === 0) {
    return NextResponse.json([]);
  }

  const products = await db.product.findMany({
    where: { id: { in: ids } },
    include: { images: { take: 1, orderBy: { sortOrder: "asc" } } },
  });

  return NextResponse.json(
    products.map((product) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      stock: product.stock,
      image: product.images[0]?.url || null,
    })),
  );
}
