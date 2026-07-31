"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type CartItem = { productId: number; quantity: number };
type Product = { id: number; name: string; price: number; stock: number; image: string | null };

const CART_KEY = "cart_items";

export default function CheckoutPage() {
  const router = useRouter();
  const [items] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as CartItem[];
    } catch {
      return [];
    }
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (items.length === 0) return;
    const ids = items.map((item) => item.productId).join(",");
    fetch(`/api/cart-products?ids=${ids}`)
      .then((response) => response.json())
      .then((data: Product[]) => setProducts(data));
  }, [items]);

  const detailed = useMemo(() => {
    return items
      .map((item) => {
        const product = products.find((entry) => entry.id === item.productId);
        if (!product) return null;
        const qty = Math.min(item.quantity, product.stock);
        return {
          productId: item.productId,
          quantity: qty,
          unitPrice: product.price,
          lineTotal: qty * product.price,
          product,
        };
      })
      .filter(Boolean) as Array<{
      productId: number;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
      product: Product;
    }>;
  }, [items, products]);

  const subtotal = detailed.reduce((sum, item) => sum + item.lineTotal, 0);

  const submitOrder = async (formData: FormData) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: String(formData.get("customerName") || ""),
          phone: String(formData.get("phone") || ""),
          email: String(formData.get("email") || ""),
          addressLine1: String(formData.get("addressLine1") || ""),
          addressLine2: String(formData.get("addressLine2") || ""),
          city: String(formData.get("city") || ""),
          state: String(formData.get("state") || ""),
          postalCode: String(formData.get("postalCode") || ""),
          country: String(formData.get("country") || "India"),
          paymentMethod: "cod",
          items: detailed.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to place order.");
        return;
      }

      localStorage.removeItem(CART_KEY);
      router.push(`/order-confirmation/${data.orderNumber}`);
    } catch {
      setError("Something went wrong while placing your order.");
    } finally {
      setLoading(false);
    }
  };

  if (detailed.length === 0) {
    return <p className="rounded-md border border-dashed border-slate-300 p-6 text-center text-slate-600">No items available for checkout.</p>;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form
        action={submitOrder}
        className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
      >
        <h1 className="text-xl font-bold">Checkout</h1>
        <input name="customerName" required placeholder="Full name" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="phone" required placeholder="Phone" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="email" placeholder="Email (optional)" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="addressLine1" required placeholder="Address line 1" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="addressLine2" placeholder="Address line 2" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <div className="grid grid-cols-2 gap-2">
          <input name="city" required placeholder="City" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input name="state" required placeholder="State" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input name="postalCode" required placeholder="Postal code" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input name="country" defaultValue="India" required placeholder="Country" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>

        <div className="rounded-md border border-slate-200 p-3">
          <p className="text-sm font-medium">Payment method</p>
          <p className="text-sm text-slate-600">Cash on Delivery</p>
        </div>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <button disabled={loading} className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {loading ? "Placing order..." : "Place order"}
        </button>
      </form>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold">Order summary</h2>
        {detailed.map((item) => (
          <div key={item.productId} className="flex items-center justify-between text-sm">
            <p>
              {item.product.name} x {item.quantity}
            </p>
            <p>₹{item.lineTotal.toLocaleString("en-IN")}</p>
          </div>
        ))}
        <div className="border-t border-slate-200 pt-2 text-base font-bold">
          Total: ₹{subtotal.toLocaleString("en-IN")}
        </div>
      </div>
    </div>
  );
}
