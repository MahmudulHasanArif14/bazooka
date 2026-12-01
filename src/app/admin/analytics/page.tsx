import { createClient } from "@/lib/supabase/server";
import {
  Users,
  Eye,
  ShoppingCart,
  TrendingUp,
  DollarSign,
  Percent,
} from "lucide-react";
import AnalyticsCharts from "./charts";
import FadeIn from "@/components/animation/fade-in";
import StaggerChildren from "@/components/animation/stagger-children";
import Link from "next/link";

const RANGES = [
  { value: "7", label: "7 Days" },
  { value: "30", label: "30 Days" },
  { value: "90", label: "90 Days" },
];

const ICON_COLORS = [
  { bg: "rgba(14,90,59,0.10)", color: "#0E5A3B" },
  { bg: "rgba(139,74,50,0.10)", color: "#8B4A32" },
  { bg: "rgba(13,43,32,0.08)", color: "#56625B" },
  { bg: "rgba(242,194,50,0.14)", color: "#B8911A" },
  { bg: "rgba(14,90,59,0.10)", color: "#0E5A3B" },
  { bg: "rgba(139,74,50,0.10)", color: "#8B4A32" },
  { bg: "rgba(14,90,59,0.10)", color: "#0E5A3B" },
  { bg: "rgba(242,194,50,0.14)", color: "#B8911A" },
];

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const supabase = await createClient();
  const { range = "30" } = await searchParams;
  const daysAgo = new Date();
  daysAgo.setDate(daysAgo.getDate() - parseInt(range));

  const [{ data: events }, { data: orders }, { data: topProducts }] =
    await Promise.all([
      supabase
        .from("analytics_events")
        .select("*")
        .gte("created_at", daysAgo.toISOString())
        .order("created_at", { ascending: true }),
      supabase
        .from("orders")
        .select("id, total, status, created_at")
        .gte("created_at", daysAgo.toISOString()),
      supabase
        .from("order_items")
        .select("product_id, product_name, quantity, line_total")
        .gte("created_at", daysAgo.toISOString()),
    ]);

  const uniqueVisitors = new Set(
    events?.map((e) => e.session_id).filter(Boolean),
  ).size;
  const pageViews =
    events?.filter((e) => e.event_name === "page_view").length || 0;
  const productViews =
    events?.filter((e) => e.event_name === "product_view").length || 0;
  const addToCarts =
    events?.filter((e) => e.event_name === "add_to_cart").length || 0;
  const checkouts =
    events?.filter((e) => e.event_name === "checkout_started").length || 0;
  const completedOrders =
    orders?.filter((o) => o.status !== "cancelled").length || 0;
  const revenue =
    orders
      ?.filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + Number(o.total), 0) || 0;
  const conversionRate =
    uniqueVisitors > 0 ? (completedOrders / uniqueVisitors) * 100 : 0;

  const dailyData: Record<
    string,
    {
      date: string;
      visitors: Set<string>;
      pageViews: number;
      orders: number;
      revenue: number;
    }
  > = {};

  events?.forEach((event) => {
    const day = new Date(event.created_at).toISOString().split("T")[0];
    if (!dailyData[day]) {
      dailyData[day] = { date: day, visitors: new Set(), pageViews: 0, orders: 0, revenue: 0 };
    }
    if (event.session_id) dailyData[day].visitors.add(event.session_id);
    if (event.event_name === "page_view") dailyData[day].pageViews++;
  });

  orders?.forEach((order) => {
    const day = new Date(order.created_at).toISOString().split("T")[0];
    if (!dailyData[day]) {
      dailyData[day] = { date: day, visitors: new Set(), pageViews: 0, orders: 0, revenue: 0 };
    }
    dailyData[day].orders++;
    dailyData[day].revenue += Number(order.total);
  });

  const chartData = Object.values(dailyData)
    .map((d) => ({
      date: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      visitors: d.visitors.size,
      pageViews: d.pageViews,
      orders: d.orders,
      revenue: d.revenue,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const productSales: Record<string, { name: string; quantity: number; revenue: number }> = {};
  topProducts?.forEach((item) => {
    if (!productSales[item.product_id]) {
      productSales[item.product_id] = { name: item.product_name, quantity: 0, revenue: 0 };
    }
    productSales[item.product_id].quantity += item.quantity;
    productSales[item.product_id].revenue += Number(item.line_total);
  });
  const topSellingProducts = Object.values(productSales)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const stats = [
    { label: "Unique Visitors", value: uniqueVisitors, icon: Users },
    { label: "Page Views", value: pageViews, icon: Eye },
    { label: "Product Views", value: productViews, icon: Eye },
    { label: "Add to Cart", value: addToCarts, icon: ShoppingCart },
    { label: "Checkout Started", value: checkouts, icon: TrendingUp },
    { label: "Orders", value: completedOrders, icon: ShoppingCart },
    { label: "Revenue", value: `Tk${revenue.toLocaleString()}`, icon: DollarSign },
    { label: "Conversion Rate", value: `${conversionRate.toFixed(2)}%`, icon: Percent },
  ];

  return (
    <div style={{ padding: "clamp(16px,3vw,32px)", display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <FadeIn y={16}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
          <div>
            <p style={{ font: "500 12px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
              Analytics
            </p>
            <h1 style={{ font: "800 clamp(20px,2.5vw,28px)/1.1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.02em", color: "var(--ink)", margin: 0 }}>
              Store Performance
            </h1>
            <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", marginTop: 4 }}>
              Last {range} days
            </p>
          </div>

          {/* Range filter */}
          <div style={{ display: "flex", gap: 4, padding: 4, borderRadius: 12, background: "var(--bg)", border: "1px solid var(--line)" }}>
            {RANGES.map((r) => {
              const isActive = range === r.value;
              return (
                <Link
                  key={r.value}
                  href={`/admin/analytics?range=${r.value}`}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 8,
                    font: "500 12px Archivo,sans-serif",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    textDecoration: "none",
                    background: isActive ? "var(--ink)" : "transparent",
                    color: isActive ? "var(--bg)" : "var(--ink2)",
                    transition: "background 0.15s, color 0.15s",
                  }}
                >
                  {r.label}
                </Link>
              );
            })}
          </div>
        </div>
      </FadeIn>

      {/* Stat cards */}
      <StaggerChildren
        stagger={0.04}
        y={16}
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
        selector=":scope > div"
      >
        {stats.map((stat, i) => {
          const ic = ICON_COLORS[i % ICON_COLORS.length];
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              style={{ padding: 20, borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <p style={{ font: "500 11px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                    {stat.label}
                  </p>
                  <p style={{ font: "800 24px/1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.03em", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                    {stat.value}
                  </p>
                </div>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: ic.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon style={{ width: 16, height: 16, color: ic.color }} />
                </div>
              </div>
            </div>
          );
        })}
      </StaggerChildren>

      {/* Charts */}
      <FadeIn y={16} delay={0.12}>
        <AnalyticsCharts data={chartData} />
      </FadeIn>

      {/* Top selling products */}
      <FadeIn y={16} delay={0.2}>
        <div style={{ padding: 22, borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <h2 style={{ font: "700 16px Archivo,sans-serif", letterSpacing: "-0.01em", color: "var(--ink)", margin: 0 }}>
              Top Selling Products
            </h2>
            <span style={{ font: "500 11px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Last {range} days
            </span>
          </div>

          {topSellingProducts.length > 0 ? (
            <div>
              {topSellingProducts.map((p, i) => {
                const rankColors = [
                  { bg: "rgba(242,194,50,0.14)", color: "#B8911A" },
                  { bg: "rgba(13,43,32,0.08)", color: "#56625B" },
                  { bg: "rgba(139,74,50,0.10)", color: "#8B4A32" },
                  { bg: "rgba(13,43,32,0.06)", color: "#56625B" },
                  { bg: "rgba(13,43,32,0.06)", color: "#56625B" },
                ];
                const rc = rankColors[i] || rankColors[4];
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "12px 0",
                      borderBottom: i < topSellingProducts.length - 1 ? "1px solid var(--line)" : "none",
                      gap: 16,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                      <span style={{
                        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        font: "700 11px Archivo,sans-serif",
                        background: rc.bg, color: rc.color,
                        fontVariantNumeric: "tabular-nums",
                      }}>
                        {i + 1}
                      </span>
                      <span style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {p.name}
                      </span>
                    </div>

                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <p style={{ font: "700 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums", margin: 0 }}>
                        Tk{p.revenue.toLocaleString()}
                      </p>
                      <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "2px 0 0" }}>
                        {p.quantity} sold
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                <ShoppingCart style={{ width: 20, height: 20, color: "var(--ink2)" }} />
              </div>
              <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>
                No sales data for this period
              </p>
            </div>
          )}
        </div>
      </FadeIn>
    </div>
  );
}
