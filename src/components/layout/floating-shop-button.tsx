"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";

export default function FloatingShopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const nearBottom =
        window.scrollY + window.innerHeight > document.body.scrollHeight - 400;
      setVisible(window.scrollY > 600 && !nearBottom);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <Link
      href="/products"
      className={`fixed bottom-6 right-6 z-40 group rounded-full pl-2 pr-5 py-2 flex items-center gap-3 transition-all duration-300 ${
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto shadow-lg"
          : "opacity-0 translate-y-6 pointer-events-none"
      }`}
      style={{
        background: "var(--ink)",
        color: "var(--bg)",
        border: "1px solid var(--line)",
      }}
    >
      <span
        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
        style={{
          background: "var(--brown)",
          color: "var(--mustard)",
        }}
      >
        <ShoppingBag className="w-4 h-4" />
      </span>

      <span
        className="text-xs md:text-sm font-semibold tracking-wide whitespace-nowrap"
        style={{ fontFamily: "var(--font-archivo), sans-serif" }}
      >
        Explore Bags
      </span>
    </Link>
  );
}
