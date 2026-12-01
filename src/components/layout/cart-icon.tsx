"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function CartIcon() {
  const { cartCount } = useCart();
  const badgeRef = useRef<HTMLSpanElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const prevCount = useRef(cartCount);

  // Pulse badge on change
  useEffect(() => {
    if (!badgeRef.current) return;
    if (cartCount > prevCount.current) {
      gsap.fromTo(
        badgeRef.current,
        { scale: 1 },
        {
          scale: 1.35,
          duration: 0.15,
          yoyo: true,
          repeat: 1,
          ease: "power2.out",
        },
      );
    }
    prevCount.current = cartCount;
  }, [cartCount]);

  return (
    <Link
      href="/cart"
      className="relative inline-flex items-center gap-2"
      style={{ color: "inherit" }}
      aria-label={`Shopping bag${cartCount > 0 ? `, ${cartCount} items` : ""}`}
    >
      <div ref={iconRef}>
        <ShoppingBag className="w-5 h-5" />
      </div>

      <span className="font-semibold text-sm">
        Bag ({cartCount})
      </span>
    </Link>
  );
}
