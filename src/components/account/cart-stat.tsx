"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/use-cart";

export default function CartStat() {
  const { cartCount } = useCart();

  return (
    <Link
      href="/cart"
      className="block h-full p-4 rounded-xl transition-all duration-300 hover:-translate-y-1 group"
      style={{
        background: "var(--card)",
        border: "1px solid var(--line)",
      }}
    >
      <div
        className="p-2 rounded-lg w-fit transition-transform duration-300 group-hover:scale-110"
        style={{ background: "var(--bg2)" }}
      >
        <ShoppingBag className="w-5 h-5" style={{ color: "var(--green)" }} />
      </div>
      <p className="text-2xl font-bold mt-3 tabular-nums" style={{ color: "var(--ink)" }}>
        {cartCount}
      </p>
      <p
        className="text-[10px] uppercase tracking-[0.2em] mt-1"
        style={{ color: "var(--ink2)" }}
      >
        Cart
      </p>
    </Link>
  );
}
