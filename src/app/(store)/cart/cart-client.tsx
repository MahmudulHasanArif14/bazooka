"use client";

import { useCart } from "@/hooks/use-cart";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Shield,
  Truck,
  RotateCcw,
} from "lucide-react";
import { gsap } from "gsap";

export default function CartClient({
  emptyState,
}: {
  emptyState: React.ReactNode;
}) {
  const { items, removeItem, updateQuantity, cartTotal, cartCount } = useCart();
  const listRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (items.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.fromTo(
      "[data-cart-header]",
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6 },
    );

    if (listRef.current) {
      const rows = listRef.current.querySelectorAll("[data-cart-row]");
      tl.fromTo(
        rows,
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, duration: 0.5, stagger: 0.08 },
        "-=0.3",
      );
    }

    tl.fromTo(
      summaryRef.current,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.6 },
      "-=0.4",
    );

    return () => {
      tl.kill();
    };
  }, [items.length]);

  if (items.length === 0) {
    return <>{emptyState}</>;
  }

  return (
    <div
      className="min-h-screen relative"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <div
        className="relative mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12"
        style={{ maxWidth: 1440 }}
      >
        {/* HEADER */}
        <div data-cart-header className="mb-8 md:mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center"
              style={{
                background: "var(--card)",
                border: "1px solid var(--line)",
                color: "var(--ink)",
              }}
            >
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h1
                className="text-2xl md:text-3xl uppercase"
                style={{
                  fontWeight: 800,
                  fontStretch: "125%",
                  letterSpacing: "-0.03em",
                }}
              >
                Shopping Bag
              </h1>
              <p className="text-xs font-medium" style={{ color: "var(--ink2)" }}>
                {cartCount} {cartCount === 1 ? "item" : "items"}
              </p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          {/* CART ITEMS */}
          <div ref={listRef} className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.variantId}
                data-cart-row
                className="group relative rounded-2xl p-4 md:p-5 transition-all duration-200"
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--line)",
                }}
              >
                <div className="flex gap-4 md:gap-6">
                  {/* Image */}
                  <Link
                    href={`/products/${item.variantId}`}
                    className="relative w-20 h-24 md:w-24 md:h-30 rounded-xl overflow-hidden shrink-0"
                    style={{
                      background: "var(--bg)",
                      border: "1px solid var(--line)",
                    }}
                  >
                    <Image
                      src={
                        item.image ||
                        "/Minimalist Beige Canvas Tote Bag.png"
                      }
                      alt={item.name}
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3
                            className="font-bold text-sm md:text-base truncate"
                            style={{
                              fontFamily: "var(--font-archivo), sans-serif",
                              color: "var(--ink)",
                            }}
                          >
                            {item.name}
                          </h3>

                          {(item.color || item.size) && (
                            <p
                              className="text-xs mt-1 flex gap-3 flex-wrap"
                              style={{ color: "var(--ink2)" }}
                            >
                              {item.color && (
                                <span className="inline-flex items-center gap-1.5">
                                  <span>Colour:</span>
                                  <span
                                    className="font-semibold"
                                    style={{ color: "var(--ink)" }}
                                  >
                                    {item.color}
                                  </span>
                                </span>
                              )}
                              {item.size && (
                                <span className="inline-flex items-center gap-1.5">
                                  <span>Size:</span>
                                  <span
                                    className="font-semibold"
                                    style={{ color: "var(--ink)" }}
                                  >
                                    {item.size}
                                  </span>
                                </span>
                              )}
                            </p>
                          )}
                        </div>

                        {/* Remove button */}
                        <button
                          onClick={() => removeItem(item.variantId)}
                          className="shrink-0 p-2 rounded-lg transition-all duration-150 hover:opacity-70 active:scale-[0.97] cursor-pointer"
                          style={{ color: "var(--ink2)" }}
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p
                        className="font-bold mt-2 text-base md:text-lg tabular-nums"
                        style={{ color: "var(--ink)" }}
                      >
                        ৳{item.price?.toLocaleString()}
                      </p>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center justify-between mt-3 md:mt-0">
                      <div
                        className="flex items-center rounded-full overflow-hidden"
                        style={{
                          background: "var(--bg)",
                          border: "1px solid var(--line)",
                        }}
                      >
                        <button
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity - 1)
                          }
                          className="p-2 transition disabled:opacity-30 cursor-pointer"
                          style={{ color: "var(--ink)" }}
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span
                          className="px-3.5 text-xs font-semibold tabular-nums min-w-[32px] text-center"
                          style={{ color: "var(--ink)" }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity + 1)
                          }
                          className="p-2 transition cursor-pointer"
                          style={{ color: "var(--ink)" }}
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p
                        className="text-sm font-bold md:hidden tabular-nums"
                        style={{ color: "var(--ink)" }}
                      >
                        ৳{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Line total — desktop */}
                  <div className="hidden md:flex items-center">
                    <p
                      className="font-bold text-base tabular-nums"
                      style={{ color: "var(--ink)" }}
                    >
                      ৳{(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            <div className="pt-4">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-sm font-semibold transition hover:underline"
                style={{ color: "var(--ink)" }}
              >
                <ArrowRight className="w-4 h-4 rotate-180" />
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* ORDER SUMMARY */}
          <div ref={summaryRef} className="lg:col-span-1">
            <div
              className="lg:sticky lg:top-28 rounded-2xl p-6 space-y-5"
              style={{
                background: "var(--card)",
                border: "1px solid var(--line)",
              }}
            >
              <h2
                className="text-lg uppercase"
                style={{
                  fontWeight: 800,
                  fontStretch: "118%",
                  letterSpacing: "-0.02em",
                  color: "var(--ink)",
                }}
              >
                Order Summary
              </h2>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span style={{ color: "var(--ink2)" }}>Subtotal</span>
                  <span className="font-bold tabular-nums" style={{ color: "var(--ink)" }}>
                    ৳{cartTotal?.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: "var(--ink2)" }}>Shipping</span>
                  <span className="text-xs" style={{ color: "var(--ink2)" }}>
                    Calculated at checkout
                  </span>
                </div>
              </div>

              {/* Delivery notice */}
              <div
                className="rounded-xl p-3 flex items-start gap-2.5"
                style={{
                  background: "var(--bg)",
                  border: "1px solid var(--line)",
                }}
              >
                <Truck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--green)" }} />
                <p className="text-xs leading-relaxed" style={{ color: "var(--ink2)" }}>
                  Handmade items dispatched in 2-3 business days across Bangladesh.
                </p>
              </div>

              <div
                className="pt-4"
                style={{ borderTop: "1px solid var(--line)" }}
              >
                <div className="flex justify-between items-baseline">
                  <span className="font-bold" style={{ color: "var(--ink)" }}>Total</span>
                  <span
                    className="font-extrabold text-2xl tabular-nums"
                    style={{ color: "var(--ink)" }}
                  >
                    ৳{cartTotal?.toLocaleString()}
                  </span>
                </div>
                <p className="text-xs mt-1" style={{ color: "var(--ink2)" }}>
                  All prices in BDT (৳)
                </p>
              </div>

              <Link
                href="/checkout"
                className="w-full py-4 rounded-full text-xs font-bold tracking-wider uppercase transition-transform duration-150 active:scale-[0.98] flex items-center justify-center gap-2"
                style={{
                  background: "var(--ink)",
                  color: "var(--bg)",
                }}
              >
                Proceed to Checkout
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              {/* Trust badges */}
              <div
                className="pt-4 space-y-2.5"
                style={{ borderTop: "1px solid var(--line)" }}
              >
                <TrustRow icon={Shield} text="Cash on delivery & secure SSL payments" />
                <TrustRow icon={RotateCcw} text="7-day easy exchange guarantee" />
                <TrustRow icon={Truck} text="Handmade in Dhaka workshop" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrustRow({ icon: Icon, text }: { icon: any; text: string }) {
  return (
    <div className="flex items-center gap-2 text-xs" style={{ color: "var(--ink2)" }}>
      <Icon className="w-3.5 h-3.5" style={{ color: "var(--green)" }} />
      <span>{text}</span>
    </div>
  );
}
