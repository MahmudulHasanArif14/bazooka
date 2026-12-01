import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Package,
  DollarSign,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";
import FadeIn from "@/components/animation/fade-in";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createClient();
  const { id } = await params;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (!profile) notFound();

  const { data: orders } = await supabase
    .from("orders")
    .select(
      `
      id, order_number, status, total, created_at,
      order_items (id, product_name, quantity)
    `,
    )
    .eq("user_id", id)
    .order("created_at", { ascending: false });

  const { data: addresses } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", id);

  const validOrders = orders?.filter((o) => o.status !== "cancelled") || [];
  const totalSpent = validOrders.reduce((s, o) => s + Number(o.total), 0);
  const avgOrder = validOrders.length > 0 ? totalSpent / validOrders.length : 0;

  const displayName = profile.full_name || "Unnamed Customer";

  const statusStyle = (s: string): React.CSSProperties => {
    switch (s) {
      case "pending":
        return { background: "rgba(242,194,50,0.14)", color: "#B8911A" };
      case "confirmed":
        return { background: "rgba(14,90,59,0.10)", color: "#0E5A3B" };
      case "processing":
        return { background: "rgba(139,74,50,0.10)", color: "#8B4A32" };
      case "dispatched":
        return { background: "rgba(242,194,50,0.14)", color: "#B8911A" };
      case "delivered":
        return { background: "rgba(14,90,59,0.10)", color: "#0E5A3B" };
      case "cancelled":
        return { background: "rgba(192,57,43,0.08)", color: "#C0392B" };
      default:
        return { background: "rgba(13,43,32,0.06)", color: "#56625B" };
    }
  };

  const initials = displayName
    .split(" ")
    .map((s: string) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const cardStyle: React.CSSProperties = {
    background: "var(--bg)",
    border: "1px solid var(--line)",
    borderRadius: 18,
    padding: "24px 28px",
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }} className="relative">
      <div className="p-6 md:p-8 space-y-6 md:space-y-8 max-w-4xl">
        {/* BACK LINK */}
        <FadeIn y={10}>
          <Link
            href="/admin/customers"
            style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 14, color: "var(--ink2)", textDecoration: "none" }}
            className="group"
          >
            <ArrowLeft style={{ width: 16, height: 16 }} className="group-hover:-translate-x-1 transition" />
            Back to customers
          </Link>
        </FadeIn>

        {/* PROFILE HEADER */}
        <FadeIn y={20}>
          <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: 24 }} className="sm:flex-row sm:items-start">
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 }} className="sm:flex-row">
              {/* Avatar */}
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={displayName}
                  style={{ width: 80, height: 80, borderRadius: 16, objectFit: "cover", border: "1px solid var(--line)", flexShrink: 0 }}
                />
              ) : (
                <div style={{ width: 80, height: 80, borderRadius: 16, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", font: "700 24px Archivo,sans-serif", color: "var(--ink2)", flexShrink: 0 }}>
                  {initials || "?"}
                </div>
              )}

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <h1 style={{ font: "700 36px Archivo,sans-serif", color: "var(--ink)", margin: 0, letterSpacing: "-0.02em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {displayName}
                </h1>

                <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
                  {profile.email && (
                    <p style={{ display: "flex", alignItems: "center", gap: 8, font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: 0, wordBreak: "break-all" }}>
                      <Mail style={{ width: 14, height: 14, color: "var(--ink2)", flexShrink: 0 }} />
                      {profile.email}
                    </p>
                  )}
                  {profile.phone && (
                    <p style={{ display: "flex", alignItems: "center", gap: 8, font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>
                      <Phone style={{ width: 14, height: 14, color: "var(--ink2)", flexShrink: 0 }} />
                      {profile.phone}
                    </p>
                  )}
                  <p style={{ display: "flex", alignItems: "center", gap: 8, font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>
                    <Calendar style={{ width: 14, height: 14, color: "var(--ink2)", flexShrink: 0 }} />
                    Joined{" "}
                    {new Date(profile.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* STATS */}
        <FadeIn y={20} delay={0.1}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
            <StatCard label="Total Orders" value={orders?.length || 0} icon={Package} />
            <StatCard label="Total Spent" value={`Tk${totalSpent.toLocaleString()}`} icon={DollarSign} />
            <StatCard label="Avg Order" value={`Tk${Math.round(avgOrder).toLocaleString()}`} icon={TrendingUp} />
          </div>
        </FadeIn>

        {/* ORDER HISTORY */}
        <FadeIn y={20} delay={0.2}>
          <div style={cardStyle}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 10, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Package style={{ width: 16, height: 16, color: "var(--ink2)" }} />
                </div>
                <h2 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>
                  Order History
                </h2>
              </div>
              <span style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)" }}>
                {orders?.length || 0} total
              </span>
            </div>

            {orders?.length ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                {orders.map((order: any, idx: number) => (
                  <Link
                    key={order.id}
                    href={`/admin/orders/${order.id}`}
                    style={{
                      display: "block",
                      padding: "16px 0",
                      borderBottom: idx < orders.length - 1 ? "1px solid var(--line)" : "none",
                      textDecoration: "none",
                    }}
                    className="group"
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <p style={{ font: "500 13px 'Courier New',monospace", color: "var(--ink)", margin: 0 }}>
                          {order.order_number}
                        </p>
                        <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "4px 0 0" }}>
                          {order.order_items?.length || 0} items ·{" "}
                          {new Date(order.created_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
                        <span style={{ font: "600 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                          Tk{order.total}
                        </span>
                        <span
                          style={{
                            ...statusStyle(order.status),
                            font: "600 10px Archivo,sans-serif",
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                            padding: "3px 9px",
                            borderRadius: 999,
                          }}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                  <Package style={{ width: 24, height: 24, color: "var(--ink2)" }} />
                </div>
                <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>No orders yet</p>
              </div>
            )}
          </div>
        </FadeIn>

        {/* SAVED ADDRESSES */}
        {addresses && addresses.length > 0 && (
          <FadeIn y={20} delay={0.3}>
            <div style={cardStyle}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 10, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <MapPin style={{ width: 16, height: 16, color: "var(--ink2)" }} />
                  </div>
                  <h2 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>
                    Saved Addresses
                  </h2>
                </div>
                <span style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)" }}>
                  {addresses.length} total
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                {addresses.map((addr, idx) => (
                  <div
                    key={addr.id}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 12,
                      padding: "12px 0",
                      borderBottom: idx < addresses.length - 1 ? "1px solid var(--line)" : "none",
                    }}
                  >
                    <div style={{ width: 32, height: 32, flexShrink: 0, borderRadius: 8, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <MapPin style={{ width: 14, height: 14, color: "var(--ink2)" }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                        <p style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>
                          {addr.full_name}
                        </p>
                        {addr.is_default && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "2px 8px", borderRadius: 999, background: "rgba(14,90,59,0.10)", color: "#0E5A3B" }}>
                            <CheckCircle2 style={{ width: 10, height: 10 }} />
                            Default
                          </span>
                        )}
                      </div>
                      <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", lineHeight: 1.5, margin: 0 }}>
                        {addr.phone} · {addr.address_line1}, {addr.city}
                        {addr.postal_code && `, ${addr.postal_code}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: any;
}) {
  return (
    <div style={{ padding: 20, borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.2em", color: "var(--ink2)", marginBottom: 8 }}>
            {label}
          </p>
          <p style={{ font: "700 24px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums", margin: 0 }}>
            {value}
          </p>
        </div>
        <div style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 10, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon style={{ width: 16, height: 16, color: "var(--ink2)" }} />
        </div>
      </div>
    </div>
  );
}
