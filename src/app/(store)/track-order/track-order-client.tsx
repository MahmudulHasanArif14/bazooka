"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Package,
  Search,
  CheckCircle2,
  Truck,
  Home,
  XCircle,
  Clock,
  Copy,
  Check,
  MapPin,
  Phone,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { trackOrder } from "@/actions/track-order";
import { gsap } from "gsap";
import { useSearchParams } from "next/navigation";

type Order = {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  payment_method: string;
  subtotal: number;
  delivery_fee: number;
  discount: number;
  total: number;
  notes: string | null;
  created_at: string;
  updated_at: string | null;
  order_items: any[];
  order_addresses: any[];
};

const STATUS_STEPS = [
  { key: "pending", label: "Pending", icon: Clock },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { key: "processing", label: "Processing", icon: Package },
  { key: "dispatched", label: "Dispatched", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Home },
];

export default function TrackOrderClient() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(
    () => searchParams.get("order")?.toUpperCase() ?? "",
  );
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const resultRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const currentStepIndex = order
    ? STATUS_STEPS.findIndex((s) => s.key === order.status)
    : -1;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!formRef.current) return;

    gsap.fromTo(
      formRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
    );
  }, []);

  useEffect(() => {
    if (!order || !resultRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-order-card]",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.12,
          ease: "power3.out",
        },
      );

      gsap.fromTo(
        "[data-progress-bar]",
        { width: "0%" },
        {
          width:
            currentStepIndex >= 0
              ? `${(currentStepIndex / (STATUS_STEPS.length - 1)) * 100}%`
              : "0%",
          duration: 1.2,
          delay: 0.4,
          ease: "power3.out",
        },
      );
    }, resultRef);

    return () => ctx.revert();
  }, [order, currentStepIndex]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setOrder(null);

    const result = await trackOrder(orderNumber);

    if (result.success && result.order) {
      setOrder(result.order as Order);
    } else {
      setError(result.error || "Not found");
    }
    setLoading(false);
  };

  const handleCopy = async () => {
    if (!order) return;
    await navigator.clipboard.writeText(order.order_number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isCancelled =
    order?.status === "cancelled" || order?.status === "returned";

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <div className="max-w-3xl mx-auto px-4 py-16 md:py-20">
        {/* HERO */}
        <div className="text-center mb-10 md:mb-14">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
            style={{ border: "1px solid var(--line)", background: "var(--card)" }}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--ink2)" }} />
            <span
              className="text-[10px] uppercase tracking-[0.25em]"
              style={{ color: "var(--ink2)" }}
            >
              Order Tracking
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
            Track Your Order
          </h1>

          <p className="max-w-md mx-auto" style={{ color: "var(--ink2)" }}>
            Enter your order number to see the latest status.
          </p>
        </div>

        {/* SEARCH FORM */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="rounded-2xl p-6 md:p-8 space-y-5 max-w-lg mx-auto"
          style={{ background: "var(--card)", border: "1px solid var(--line)" }}
        >
          <div>
            <label
              className="block text-[10px] uppercase tracking-[0.25em] mb-2"
              style={{ color: "var(--ink2)" }}
            >
              Order Number
            </label>
            <div className="relative">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: "var(--ink2)" }}
              />
              <input
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                placeholder="BAZOOKA-2026-A7K2P9"
                required
                className="w-full rounded-lg pl-11 pr-4 py-3.5 font-mono tracking-wider text-sm focus:outline-none transition"
                style={{
                  background: "var(--bg)",
                  border: "1px solid var(--line)",
                  color: "var(--ink)",
                }}
              />
            </div>
            <p className="text-xs mt-2" style={{ color: "var(--ink2)" }}>
              You'll find this in your order confirmation email
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl text-xs tracking-[0.2em] font-medium transition disabled:opacity-40 flex items-center justify-center gap-2"
            style={{ background: "var(--ink)", color: "var(--bg)" }}
          >
            {loading ? (
              <>
                <span
                  className="w-3.5 h-3.5 border-2 rounded-full animate-spin"
                  style={{ borderColor: "var(--ink2)", borderTopColor: "var(--bg)" }}
                />
                SEARCHING...
              </>
            ) : (
              <>
                TRACK ORDER
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* ERROR */}
        {error && (
          <div className="mt-6 max-w-lg mx-auto bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex items-start gap-3">
            <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-600 leading-relaxed">{error}</p>
          </div>
        )}

        {/* ORDER DETAILS */}
        {order && (
          <div ref={resultRef} className="mt-10 space-y-5">
            {/* Header Card */}
            <div
              data-order-card
              className="rounded-2xl p-6"
              style={{ background: "var(--card)", border: "1px solid var(--line)" }}
            >
              <div className="flex justify-between items-start flex-wrap gap-4">
                <div>
                  <p
                    className="text-[10px] uppercase tracking-[0.2em] mb-2"
                    style={{ color: "var(--ink2)" }}
                  >
                    Order Number
                  </p>
                  <div className="flex items-center gap-2">
                    <p className="font-bold font-mono text-lg">
                      {order.order_number}
                    </p>
                    <button
                      onClick={handleCopy}
                      className="transition p-1 rounded"
                      style={{ color: "var(--ink2)" }}
                      title="Copy order number"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs mt-2" style={{ color: "var(--ink2)" }}>
                    Placed on{" "}
                    {new Date(order.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>

                <div className="text-right">
                  <p
                    className="text-[10px] uppercase tracking-[0.2em] mb-2"
                    style={{ color: "var(--ink2)" }}
                  >
                    Total
                  </p>
                  <p className="font-bold text-2xl tabular-nums">
                    Tk{order.total}
                  </p>
                  <p
                    className="text-xs capitalize mt-1"
                    style={{ color: "var(--ink2)" }}
                  >
                    {order.payment_method.replace("_", " ")}
                  </p>
                </div>
              </div>
            </div>

            {/* Status Timeline */}
            <div
              data-order-card
              className="rounded-2xl p-6 md:p-8"
              style={{ background: "var(--card)", border: "1px solid var(--line)" }}
            >
              <h2 className="text-lg font-bold mb-6">Order Status</h2>

              {isCancelled ? (
                <div className="flex items-center gap-3 p-4 bg-red-500/5 border border-red-500/20 rounded-xl">
                  <XCircle className="w-6 h-6 text-red-500 shrink-0" />
                  <div>
                    <p className="font-semibold text-red-600 capitalize">
                      Order {order.status}
                    </p>
                    <p className="text-sm text-red-500/80 mt-0.5">
                      Contact support if you have questions.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  {/* Progress bar track */}
                  <div
                    className="absolute top-5 left-5 right-5 h-0.5"
                    style={{ background: "var(--line)" }}
                  />
                  {/* Progress fill */}
                  <div
                    data-progress-bar
                    className="absolute top-5 left-5 h-0.5 bg-green-600 transition-all"
                    style={{
                      width:
                        currentStepIndex >= 0
                          ? `calc((100% - 40px) * ${currentStepIndex / (STATUS_STEPS.length - 1)})`
                          : "0%",
                    }}
                  />

                  {/* Steps */}
                  <div className="relative flex justify-between">
                    {STATUS_STEPS.map((step, i) => {
                      const Icon = step.icon;
                      const isComplete = i <= currentStepIndex;
                      const isCurrent = i === currentStepIndex;
                      return (
                        <div
                          key={step.key}
                          className="flex flex-col items-center flex-1"
                        >
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                              isCurrent
                                ? "shadow-[0_0_20px_rgba(22,163,74,0.3)] scale-110"
                                : ""
                            }`}
                            style={
                              isComplete
                                ? {
                                    background: "rgba(22,163,74,0.1)",
                                    borderColor: "rgb(22,163,74)",
                                    color: "rgb(22,163,74)",
                                  }
                                : {
                                    background: "var(--bg)",
                                    borderColor: "var(--line)",
                                    color: "var(--ink2)",
                                  }
                            }
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <p
                            className="text-[10px] uppercase tracking-[0.15em] mt-3 text-center transition-colors"
                            style={{
                              color: isComplete ? "var(--ink)" : "var(--ink2)",
                              fontWeight: isComplete ? 600 : 400,
                            }}
                          >
                            {step.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Order Items */}
            <div
              data-order-card
              className="rounded-2xl p-6 md:p-8"
              style={{ background: "var(--card)", border: "1px solid var(--line)" }}
            >
              <h2 className="text-lg font-bold mb-5">
                Items ({order.order_items.length})
              </h2>
              <div className="space-y-4">
                {order.order_items.map((item: any) => (
                  <div
                    key={item.id}
                    className="flex justify-between gap-4 pb-4 last:pb-0"
                    style={{ borderBottom: "1px solid var(--line)" }}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{item.product_name}</p>
                      {item.variant_name && (
                        <p className="text-xs mt-0.5" style={{ color: "var(--ink2)" }}>
                          {item.variant_name}
                        </p>
                      )}
                      <p className="text-xs mt-1.5 tabular-nums" style={{ color: "var(--ink2)" }}>
                        Tk{item.unit_price} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-medium text-sm tabular-nums whitespace-nowrap">
                      Tk{item.line_total}
                    </p>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div
                className="mt-6 pt-5 space-y-2.5"
                style={{ borderTop: "1px solid var(--line)" }}
              >
                <div className="flex justify-between text-sm">
                  <span style={{ color: "var(--ink2)" }}>Subtotal</span>
                  <span className="tabular-nums">Tk{order.subtotal}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: "var(--ink2)" }}>Delivery</span>
                  <span className="tabular-nums">
                    {Number(order.delivery_fee) === 0
                      ? "FREE"
                      : `Tk${order.delivery_fee}`}
                  </span>
                </div>
                {Number(order.discount) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">Discount</span>
                    <span className="text-green-600 tabular-nums">
                      -Tk{order.discount}
                    </span>
                  </div>
                )}
                <div
                  className="flex justify-between font-bold pt-3"
                  style={{ borderTop: "1px solid var(--line)" }}
                >
                  <span>Total</span>
                  <span className="text-lg tabular-nums">Tk{order.total}</span>
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            {order.order_addresses?.[0] && (
              <div
                data-order-card
                className="rounded-2xl p-6 md:p-8"
                style={{ background: "var(--card)", border: "1px solid var(--line)" }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-4 h-4" style={{ color: "var(--ink2)" }} />
                  <h2 className="text-lg font-bold">Delivery Address</h2>
                </div>
                <div className="space-y-1.5 text-sm">
                  <p className="font-medium">
                    {order.order_addresses[0].full_name}
                  </p>
                  <p className="flex items-center gap-2" style={{ color: "var(--ink2)" }}>
                    <Phone className="w-3 h-3" />
                    {order.order_addresses[0].phone}
                  </p>
                  <p className="mt-2 leading-relaxed" style={{ color: "var(--ink2)" }}>
                    {order.order_addresses[0].address_line1}
                  </p>
                  <p style={{ color: "var(--ink2)" }}>
                    {order.order_addresses[0].city}
                    {order.order_addresses[0].postal_code &&
                      `, ${order.order_addresses[0].postal_code}`}
                  </p>
                  {order.order_addresses[0].delivery_notes && (
                    <p
                      className="text-xs italic mt-3 pt-3"
                      style={{
                        color: "var(--ink2)",
                        borderTop: "1px solid var(--line)",
                      }}
                    >
                      Note: {order.order_addresses[0].delivery_notes}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Help */}
            <div
              data-order-card
              className="text-center text-sm pt-4"
              style={{ color: "var(--ink2)" }}
            >
              Need help?{" "}
              <Link
                href="/contact"
                className="underline underline-offset-4 transition"
                style={{ color: "var(--ink)" }}
              >
                Contact support
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
