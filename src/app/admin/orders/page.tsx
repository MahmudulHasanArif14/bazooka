import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Package, ShoppingCart, ChevronRight } from "lucide-react";
import FadeIn from "@/components/animation/fade-in";

function statusStyle(s: string): React.CSSProperties {
  switch (s) {
    case "pending":
      return { background: "rgba(242,194,50,0.14)", color: "#B8911A" };
    case "confirmed":
      return { background: "rgba(13,43,32,0.10)", color: "#0E5A3B" };
    case "processing":
      return { background: "rgba(139,74,50,0.10)", color: "#8B4A32" };
    case "packed":
      return { background: "rgba(13,43,32,0.06)", color: "#56625B" };
    case "dispatched":
      return { background: "rgba(139,74,50,0.08)", color: "#8B4A32" };
    case "delivered":
      return { background: "rgba(14,90,59,0.10)", color: "#0E5A3B" };
    case "cancelled":
      return { background: "rgba(192,57,43,0.08)", color: "#C0392B" };
    default:
      return { background: "rgba(13,43,32,0.06)", color: "#56625B" };
  }
}

function paymentStyle(s: string): React.CSSProperties {
  switch (s) {
    case "paid":
      return { background: "rgba(14,90,59,0.10)", color: "#0E5A3B" };
    case "pending":
      return { background: "rgba(242,194,50,0.14)", color: "#B8911A" };
    case "failed":
      return { background: "rgba(192,57,43,0.08)", color: "#C0392B" };
    case "refunded":
      return { background: "rgba(13,43,32,0.06)", color: "#56625B" };
    default:
      return { background: "rgba(13,43,32,0.06)", color: "#56625B" };
  }
}

const BADGE_BASE: React.CSSProperties = {
  display: "inline-flex", alignItems: "center",
  font: "600 10px Archivo,sans-serif",
  textTransform: "uppercase", letterSpacing: "0.08em",
  padding: "3px 9px", borderRadius: 999,
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const supabase = await createClient();
  const { status } = await searchParams;

  let query = supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  if (status && status !== "all") query = query.eq("status", status);

  const { data: orders } = await query;

  const { data: allOrders } = await supabase.from("orders").select("status");
  const statusCounts: Record<string, number> = { all: allOrders?.length || 0 };
  allOrders?.forEach((o) => {
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
  });

  const statuses = [
    { value: "all", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "confirmed", label: "Confirmed" },
    { value: "processing", label: "Processing" },
    { value: "packed", label: "Packed" },
    { value: "dispatched", label: "Dispatched" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const activeStatus = status || "all";

  return (
    <div style={{ padding: "clamp(16px,3vw,32px)", display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <FadeIn y={16}>
        <div>
          <p style={{ font: "500 12px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
            Sales
          </p>
          <h1 style={{ font: "800 clamp(20px,2.5vw,28px)/1.1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.02em", color: "var(--ink)", margin: 0 }}>
            Orders
          </h1>
          <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", marginTop: 4 }}>
            Manage and track customer orders
          </p>
        </div>
      </FadeIn>

      {/* Filter Tabs */}
      <FadeIn y={16} delay={0.05}>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
          {statuses.map((s) => {
            const count = statusCounts[s.value] || 0;
            const isActive = activeStatus === s.value;
            if (s.value !== "all" && count === 0) return null;
            return (
              <Link
                key={s.value}
                href={s.value === "all" ? "/admin/orders" : `/admin/orders?status=${s.value}`}
                style={{
                  flexShrink: 0, whiteSpace: "nowrap",
                  display: "inline-flex", alignItems: "center", gap: 6,
                  padding: "7px 14px", borderRadius: 10,
                  font: "500 11px Archivo,sans-serif",
                  textTransform: "uppercase", letterSpacing: "0.08em",
                  textDecoration: "none",
                  background: isActive ? "var(--ink)" : "var(--bg)",
                  color: isActive ? "var(--bg)" : "var(--ink2)",
                  border: `1px solid ${isActive ? "transparent" : "var(--line)"}`,
                }}
              >
                {s.label}
                {count > 0 && (
                  <span style={{
                    font: "600 9px Archivo,sans-serif",
                    padding: "1px 5px", borderRadius: 5,
                    background: isActive ? "rgba(255,255,255,0.15)" : "var(--bg2)",
                    color: isActive ? "var(--bg)" : "var(--ink2)",
                    fontVariantNumeric: "tabular-nums",
                  }}>
                    {count}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </FadeIn>

      {/* Orders */}
      {orders?.length ? (
        <>
          {/* Desktop Table */}
          <FadeIn y={16} delay={0.1}>
            <div className="hidden md:block" style={{ borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", overflow: "hidden" }}>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "var(--bg2)", borderBottom: "1px solid var(--line)" }}>
                      {["Order", "Customer", "Items", "Total", "Payment", "Status", "Date"].map((h) => (
                        <th key={h} style={{ padding: "12px 16px", font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--ink2)", textAlign: "left" }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order, idx) => (
                      <tr key={order.id} style={{ borderBottom: idx < orders.length - 1 ? "1px solid var(--line)" : "none" }}>
                        <td style={{ padding: "14px 16px" }}>
                          <Link href={`/admin/orders/${order.id}`} style={{ font: "500 12px/1 'Courier New',monospace", color: "var(--ink)", textDecoration: "none" }}>
                            {order.order_number}
                          </Link>
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink)", margin: 0, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {order.guest_email}
                          </p>
                          {order.guest_phone && (
                            <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "2px 0 0" }}>
                              {order.guest_phone}
                            </p>
                          )}
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, font: "400 13px Archivo,sans-serif", color: "var(--ink2)" }}>
                            <ShoppingCart style={{ width: 13, height: 13 }} />
                            <span style={{ fontVariantNumeric: "tabular-nums" }}>{order.order_items?.length || 0}</span>
                          </div>
                        </td>
                        <td style={{ padding: "14px 16px", font: "600 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                          Tk{order.total}
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <span style={{ ...BADGE_BASE, ...paymentStyle(order.payment_status) }}>
                            {order.payment_status}
                          </span>
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <span style={{ ...BADGE_BASE, ...statusStyle(order.status) }}>
                            {order.status}
                          </span>
                        </td>
                        <td style={{ padding: "14px 16px", font: "400 11px Archivo,sans-serif", color: "var(--ink2)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                          {new Date(order.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </FadeIn>

          {/* Mobile Cards */}
          <div className="md:hidden" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/admin/orders/${order.id}`}
                style={{ display: "block", padding: 16, borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", textDecoration: "none" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ font: "500 12px/1 'Courier New',monospace", color: "var(--ink)", margin: 0 }}>
                      {order.order_number}
                    </p>
                    <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "3px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {order.guest_email}
                    </p>
                  </div>
                  <ChevronRight style={{ width: 14, height: 14, color: "var(--ink2)", flexShrink: 0 }} />
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                  <span style={{ ...BADGE_BASE, ...statusStyle(order.status) }}>{order.status}</span>
                  <span style={{ ...BADGE_BASE, ...paymentStyle(order.payment_status) }}>{order.payment_status}</span>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, font: "400 11px Archivo,sans-serif", color: "var(--ink2)" }}>
                    <ShoppingCart style={{ width: 12, height: 12 }} />
                    <span style={{ fontVariantNumeric: "tabular-nums" }}>{order.order_items?.length || 0} items</span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ font: "600 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums", margin: 0 }}>
                      Tk{order.total}
                    </p>
                    <p style={{ font: "400 10px Archivo,sans-serif", color: "var(--ink2)", margin: "2px 0 0", fontVariantNumeric: "tabular-nums" }}>
                      {new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      ) : (
        <FadeIn y={16} delay={0.1}>
          <div style={{ padding: "48px 24px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", textAlign: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Package style={{ width: 24, height: 24, color: "var(--ink2)" }} />
            </div>
            <h2 style={{ font: "700 20px Archivo,sans-serif", color: "var(--ink)", margin: "0 0 8px" }}>
              {status && status !== "all" ? "No orders with this status" : "No orders yet"}
            </h2>
            <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: "0 0 24px" }}>
              {status && status !== "all"
                ? "Try a different filter, or view all orders."
                : "Orders will appear here as customers check out."}
            </p>
            {status && status !== "all" && (
              <Link
                href="/admin/orders"
                style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 44, padding: "0 24px", borderRadius: 999, background: "var(--ink)", color: "var(--bg)", font: "600 11px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", textDecoration: "none" }}
              >
                View All Orders
              </Link>
            )}
          </div>
        </FadeIn>
      )}
    </div>
  );
}
