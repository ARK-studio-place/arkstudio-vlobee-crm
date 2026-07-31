"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type CartItem = { productId: number; quantity: number };
type Product = { id: number; name: string; slug: string; price: number; stock: number; image: string | null };

const CART_KEY = "cart_items";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as CartItem[];
      return parsed.filter((item) => item.quantity > 0);
    } catch {
      return [];
    }
  });
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (items.length === 0) return;

    const ids = items.map((item) => item.productId).join(",");
    fetch(`/api/cart-products?ids=${ids}`)
      .then((response) => response.json())
      .then((data: Product[]) => setProducts(data));
  }, [items]);

  const detailedItems = useMemo(() => {
    return items
      .map((item) => {
        const product = products.find((entry) => entry.id === item.productId);
        if (!product) return null;
        return {
          ...item,
          product,
          quantity: Math.min(item.quantity, product.stock),
          lineTotal: product.price * Math.min(item.quantity, product.stock),
        };
      })
      .filter(Boolean) as Array<{
      productId: number;
      quantity: number;
      product: Product;
      lineTotal: number;
    }>;
  }, [items, products]);

  useEffect(() => {
    if (detailedItems.length === 0) return;
    localStorage.setItem(
      CART_KEY,
      JSON.stringify(
        detailedItems.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      ),
    );
  }, [detailedItems]);

  const subtotal = detailedItems.reduce((sum, item) => sum + item.lineTotal, 0);

  const updateQty = (productId: number, quantity: number) => {
    const next = items
      .map((item) => (item.productId === productId ? { ...item, quantity: Math.max(1, quantity) } : item))
      .filter((item) => item.quantity > 0);
    setItems(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  };

  const removeItem = (productId: number) => {
    const next = items.filter((item) => item.productId !== productId);
    setItems(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  };

  if (items.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Your cart</h1>
        <p className="rounded-md border border-dashed border-slate-300 p-6 text-center text-slate-600">
          Your cart is empty.
        </p>
        <Link href="/products" className="inline-flex rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Your cart</h1>
      <div className="space-y-4">
        {detailedItems.map((item) => (
          <div key={item.productId} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <img src={item.product.image || "https://placehold.co/200x200"} alt={item.product.name} className="h-20 w-20 rounded-md object-cover" />
            <div className="flex-1 space-y-1">
              <p className="font-semibold">{item.product.name}</p>
              <p className="text-sm text-slate-600">₹{item.product.price.toLocaleString("en-IN")}</p>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={item.product.stock}
                  value={item.quantity}
                  onChange={(event) => updateQty(item.productId, Number(event.target.value))}
                  className="w-20 rounded-md border border-slate-300 px-2 py-1 text-sm"
                />
                <button type="button" onClick={() => removeItem(item.productId)} className="text-sm font-medium text-red-600">
                  Remove
                </button>
              </div>
            </div>
            <p className="text-sm font-semibold">₹{item.lineTotal.toLocaleString("en-IN")}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-sm text-slate-600">Subtotal</p>
        <p className="text-xl font-bold">₹{subtotal.toLocaleString("en-IN")}</p>
        <Link href="/checkout" className="mt-3 inline-flex w-full justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}
