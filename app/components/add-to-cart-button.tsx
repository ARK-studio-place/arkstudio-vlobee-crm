"use client";

import { useState } from "react";

type CartItem = {
  productId: number;
  quantity: number;
};

const CART_KEY = "cart_items";

function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(CART_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CartItem[];
  } catch {
    return [];
  }
}

export function AddToCartButton({ productId, stock }: { productId: number; stock: number }) {
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState("");

  const addToCart = () => {
    const cart = readCart();
    const existing = cart.find((item) => item.productId === productId);

    if (existing) {
      existing.quantity = Math.min(existing.quantity + qty, stock);
    } else {
      cart.push({ productId, quantity: Math.min(qty, stock) });
    }

    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    setMessage("Added to cart");
  };

  if (stock < 1) {
    return <p className="text-sm font-medium text-red-600">Out of stock</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <label htmlFor="qty" className="text-sm font-medium text-slate-700">
          Qty
        </label>
        <input
          id="qty"
          type="number"
          min={1}
          max={stock}
          value={qty}
          onChange={(event) => {
            const next = Number(event.target.value);
            setQty(Number.isNaN(next) ? 1 : Math.max(1, Math.min(next, stock)));
          }}
          className="w-20 rounded-md border border-slate-300 px-2 py-1"
        />
      </div>
      <button
        type="button"
        onClick={addToCart}
        className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
      >
        Add to cart
      </button>
      {message ? <p className="text-sm text-emerald-600">{message}</p> : null}
    </div>
  );
}
