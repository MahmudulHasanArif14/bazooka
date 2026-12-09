import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Package, ChevronRight, ArrowLeft } from "lucide-react";
import FadeIn from "@/components/animation/fade-in";
import StaggerChildren from "@/components/animation/stagger-children";

export default async function OrdersListPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirect=/account/orders");

  const { status } = await searchParams;

  let query = supabase
    .from("orders")
    .select(
      `
      id, order_number, status, total, created_at,
      order_items (id, product_name, quantity, product_image_url)
    `,
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  const { data: orders } = await query;

  const { data: allOrders } = await supabase
    .from("orders")
    .select("status")
    .eq("user_id", user.id);

  const statusCounts: Record<string, number> = { all: allOrders?.length || 0 };
  allOrders?.forEach((o) => {
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
  });

  const filters = [
    { value: "all", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "confirmed", label: "Confirmed" },
    { value: "processing", label: "Processing" },
    { value: "dispatched", label: "Dispatched" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const statusColor = (s: string) => {
    switch (s) {
      case "pending":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "confirmed":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "processing":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "packed":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "dispatched":
        return "bg-orange-50 text-orange-700 border-orange-200";
      case "delivered":
        return "bg-green-50 text-green-700 border-green-200";
      case "cancelled":
        return "bg-red-50 text-red-700 border-red-200";
      case "returned":
        return "bg-[var(--bg2)] text-[var(--ink2)] border-[var(--line)]";
      default:
        return "bg-[var(--bg2)] text-[var(--ink2)] border-[var(--line)]";
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <div className="relative max-w-4xl mx-auto px-4 py-12 md:py-16 space-y-8">
        {/* ============================================================ */}
        {/* HEADER */}
        {/* ============================================================ */}
        <FadeIn y={20}>
          <div className="pb-8" style={{ borderBottom: "1px solid var(--line)" }}>
            <Link
              href="/account"
              className="inline-flex items-center gap-1 text-sm transition group mb-4"
              style={{ color: "var(--ink2)" }}
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition" />
              Back to account
            </Link>

            <p className="text-[10px] uppercase tracking-[0.3em] mb-3" style={{ color: "var(--ink2)" }}>
              Account
            </p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
              My Orders
            </h1>
            <p style={{ color: "var(--ink2)" }}>
              {statusCounts.all} order{statusCounts.all !== 1 ? "s" : ""} total
            </p>
          </div>
        </FadeIn>

        {/* ============================================================ */}
        {/* FILTER TABS */}
        {/* ============================================================ */}
        <FadeIn y={20} delay={0.1}>
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {filters.map((f) => {
              const count = statusCounts[f.value] || 0;
              const isActive = (status || "all") === f.value;
              if (f.value !== "all" && count === 0) return null;

              return (
                <Link
                  key={f.value}
                  href={
                    f.value === "all"
                      ? "/account/orders"
                      : `/account/orders?status=${f.value}`
                  }
                  className="whitespace-nowrap px-4 py-2 rounded-lg text-xs font-medium tracking-wider transition-all duration-300 flex items-center gap-2"
                  style={
                    isActive
                      ? { background: "var(--ink)", color: "var(--bg)" }
                      : { background: "var(--card)", border: "1px solid var(--line)", color: "var(--ink2)" }
                  }
                >
                  {f.label}
                  {count > 0 && (
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded tabular-nums"
                      style={
                        isActive
                          ? { background: "rgba(255,255,255,0.15)", color: "var(--bg)" }
                          : { background: "var(--bg2)", color: "var(--ink2)" }
                      }
                    >
                      {count}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </FadeIn>

        {/* ============================================================ */}
        {/* ORDERS LIST */}
        {/* ============================================================ */}
        {orders?.length ? (
          <StaggerChildren
            stagger={0.06}
            y={20}
            className="space-y-3"
            selector=":scope > a"
          >
            {orders.map((order) => {
              const firstItem = order.order_items?.[0];
              const extraCount = (order.order_items?.length || 1) - 1;

              return (
                <Link
                  key={order.id}
                  href={`/account/orders/${order.order_number}`}
                  className="block rounded-2xl p-5 md:p-6 transition-all duration-300 group"
                  style={{ background: "var(--card)", border: "1px solid var(--line)" }}
                >
                  <div className="flex justify-between items-start gap-4 flex-wrap">
                    {/* Left: Order info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <p className="font-mono font-bold" style={{ color: "var(--ink)" }}>
                          {order.order_number}
                        </p>
                        <span
                          className={`text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full border font-medium ${statusColor(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <p className="text-xs mt-2" style={{ color: "var(--ink2)" }}>
                        Placed on{" "}
                        {new Date(order.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>

                      {firstItem && (
                        <p className="text-sm mt-3 truncate" style={{ color: "var(--ink2)" }}>
                          {firstItem.product_name}
                          {extraCount > 0 && (
                            <span style={{ color: "var(--ink2)", opacity: 0.6 }}>
                              {" "}
                              + {extraCount} more item
                              {extraCount > 1 ? "s" : ""}
                            </span>
                          )}
                        </p>
                      )}
                    </div>

                    {/* Right: Total + arrow */}
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-[0.2em] mb-1" style={{ color: "var(--ink2)" }}>
                          Total
                        </p>
                        <p className="font-bold text-lg tabular-nums" style={{ color: "var(--ink)" }}>
                          Tk{order.total}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-all duration-300" style={{ color: "var(--ink2)" }} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </StaggerChildren>
        ) : (
          <FadeIn y={20} delay={0.15}>
            <div className="rounded-2xl p-12 text-center" style={{ background: "var(--card)", border: "1px solid var(--line)" }}>
              <div className="relative inline-flex mb-6">
                <div className="relative w-20 h-20 rounded-3xl flex items-center justify-center" style={{ background: "var(--bg2)", border: "1px solid var(--line)" }}>
                  <Package className="w-8 h-8" style={{ color: "var(--ink2)" }} />
                </div>
              </div>

              <h2 className="text-2xl md:text-3xl font-bold mb-3">
                {status ? "No orders with this status" : "No orders yet"}
              </h2>

              <p className="text-sm mb-8 max-w-md mx-auto leading-relaxed" style={{ color: "var(--ink2)" }}>
                {status
                  ? "Try a different filter, or view all orders."
                  : "Start shopping and your orders will appear here."}
              </p>

              <div className="flex gap-3 justify-center flex-wrap">
                {status && (
                  <Link
                    href="/account/orders"
                    className="text-xs px-5 py-3 rounded-xl transition"
                    style={{ border: "1px solid var(--line)", color: "var(--ink2)" }}
                  >
                    Clear filter
                  </Link>
                )}
                <Link
                  href="/products"
                  className="text-xs px-6 py-3 rounded-xl tracking-[0.2em] font-medium transition"
                  style={{ background: "var(--ink)", color: "var(--bg)" }}
                >
                  START SHOPPING
                </Link>
              </div>
            </div>
          </FadeIn>
        )}
      </div>
    </div>
  );
}
