import { createClient } from "@/lib/supabase/server";
import { Users, ShoppingBag, TrendingUp, Search, DollarSign } from "lucide-react";
import CustomerTable from "./customer-table";
import FadeIn from "@/components/animation/fade-in";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const supabase = await createClient();
  const { q } = await searchParams;

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email, phone, avatar_url, role, created_at")
    .order("created_at", { ascending: false });

  const { data: orders } = await supabase
    .from("orders")
    .select("user_id, guest_email, total, status, created_at");

  const statsMap = new Map<string, { orders: number; spent: number; lastOrder: string | null }>();
  orders?.forEach((order) => {
    const key = order.user_id || `guest:${order.guest_email}`;
    if (!statsMap.has(key)) statsMap.set(key, { orders: 0, spent: 0, lastOrder: null });
    const s = statsMap.get(key)!;
    if (order.status !== "cancelled") { s.orders++; s.spent += Number(order.total); }
    if (!s.lastOrder || order.created_at > s.lastOrder) s.lastOrder = order.created_at;
  });

  const customers = (profiles || [])
    .filter((p) => p.role === "customer")
    .map((p) => ({ ...p, stats: statsMap.get(p.id) || { orders: 0, spent: 0, lastOrder: null } }));

  const filtered = q
    ? customers.filter(
        (c) =>
          c.full_name?.toLowerCase().includes(q.toLowerCase()) ||
          c.email?.toLowerCase().includes(q.toLowerCase()) ||
          c.phone?.includes(q),
      )
    : customers;

  const totalCustomers = customers.length;
  const totalRevenue = customers.reduce((sum, c) => sum + c.stats.spent, 0);
  const avgOrderValue = totalCustomers > 0
    ? totalRevenue / Math.max(1, customers.reduce((sum, c) => sum + c.stats.orders, 0))
    : 0;
  const activeCustomers = customers.filter((c) => c.stats.orders > 0).length;

  const stats = [
    { label: "Total Customers", value: totalCustomers, icon: Users, iconBg: "rgba(14,90,59,0.10)", iconColor: "#0E5A3B" },
    { label: "With Orders", value: activeCustomers, icon: ShoppingBag, iconBg: "rgba(139,74,50,0.10)", iconColor: "#8B4A32" },
    { label: "Total Revenue", value: `Tk${totalRevenue.toLocaleString()}`, icon: DollarSign, iconBg: "rgba(13,43,32,0.08)", iconColor: "#56625B" },
    { label: "Avg Order", value: `Tk${Math.round(avgOrderValue).toLocaleString()}`, icon: TrendingUp, iconBg: "rgba(242,194,50,0.14)", iconColor: "#B8911A" },
  ];

  return (
    <div style={{ padding: "clamp(16px,3vw,32px)", display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <FadeIn y={16}>
        <div>
          <p style={{ font: "500 12px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
            People
          </p>
          <h1 style={{ font: "800 clamp(20px,2.5vw,28px)/1.1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.02em", color: "var(--ink)", margin: 0 }}>
            Customers
          </h1>
          <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", marginTop: 4 }}>
            Manage your customers and view their order history
          </p>
        </div>
      </FadeIn>

      {/* Stats */}
      <FadeIn y={16} delay={0.05}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} style={{ padding: "18px 20px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink2)", marginBottom: 8, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {s.label}
                    </p>
                    <p style={{ font: "800 clamp(18px,2vw,24px)/1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.03em", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                      {s.value}
                    </p>
                  </div>
                  <div style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 10, background: s.iconBg, display: "flex", alignItems: "center", justifyContent: "center", marginLeft: 12 }}>
                    <Icon style={{ width: 16, height: 16, color: s.iconColor }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </FadeIn>

      {/* Search */}
      <FadeIn y={16} delay={0.1}>
        <form method="GET" style={{ maxWidth: 400 }}>
          <div style={{ position: "relative" }}>
            <Search style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", width: 14, height: 14, color: "var(--ink2)", pointerEvents: "none" }} />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search by name, email, or phone..."
              style={{
                width: "100%", boxSizing: "border-box",
                background: "var(--bg)", border: "1px solid var(--line)",
                color: "var(--ink)", borderRadius: 12,
                paddingLeft: 40, paddingRight: 16, paddingTop: 11, paddingBottom: 11,
                font: "400 13px Archivo,sans-serif", outline: "none",
              }}
            />
          </div>
        </form>
      </FadeIn>

      {/* Table */}
      <FadeIn y={16} delay={0.15}>
        <CustomerTable customers={filtered} />
      </FadeIn>
    </div>
  );
}
