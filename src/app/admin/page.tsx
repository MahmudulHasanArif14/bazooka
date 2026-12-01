import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  AlertTriangle,
  ArrowRight,
  Clock,
  Boxes,
  TrendingUp,
} from "lucide-react";
import FadeIn from "@/components/animation/fade-in";
import StaggerChildren from "@/components/animation/stagger-children";

export default async function AdminDashboard() {
  const supabase = await createClient();

  const [
    { count: totalOrders },
    { count: pendingOrders },
    { count: totalProducts },
    { count: totalCustomers },
    { data: recentOrders },
    { data: revenueData },
    { data: lowStockVariants },
  ] = await Promise.all([
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "customer"),
    supabase
      .from("orders")
      .select("order_number, guest_email, total, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("orders").select("total").eq("status", "delivered"),
    supabase
      .from("product_variants")
      .select("id, sku, stock_quantity, low_stock_threshold, products(name)")
      .lt("stock_quantity", 5)
      .limit(5),
  ]);

  const totalRevenue =
    revenueData?.reduce((sum, o) => sum + Number(o.total), 0) || 0;

  const stats = [
    {
      label: "Total Revenue",
      value: `Tk${totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      iconBg: "rgba(14,90,59,0.12)",
      iconColor: "#0E5A3B",
      href: "/admin/analytics",
    },
    {
      label: "Total Orders",
      value: totalOrders || 0,
      icon: ShoppingCart,
      iconBg: "rgba(13,43,32,0.08)",
      iconColor: "var(--ink)",
      href: "/admin/orders",
    },
    {
      label: "Pending Orders",
      value: pendingOrders || 0,
      icon: Clock,
      iconBg: "rgba(242,194,50,0.18)",
      iconColor: "#7A5C00",
      href: "/admin/orders?status=pending",
    },
    {
      label: "Active Products",
      value: totalProducts || 0,
      icon: Package,
      iconBg: "rgba(139,74,50,0.12)",
      iconColor: "var(--brown)",
      href: "/admin/products",
    },
    {
      label: "Customers",
      value: totalCustomers || 0,
      icon: Users,
      iconBg: "rgba(14,90,59,0.08)",
      iconColor: "var(--green)",
      href: "/admin/customers",
    },
  ];

  const statusColors: Record<string, { bg: string; color: string }> = {
    pending:    { bg: "rgba(242,194,50,0.15)",  color: "#7A5C00" },
    confirmed:  { bg: "rgba(14,90,59,0.12)",    color: "#0E5A3B" },
    processing: { bg: "rgba(100,60,160,0.12)",  color: "#5B2C8A" },
    dispatched: { bg: "rgba(200,100,20,0.12)",  color: "#8B4A00" },
    delivered:  { bg: "rgba(14,90,59,0.18)",    color: "#0E5A3B" },
    cancelled:  { bg: "rgba(178,58,42,0.12)",   color: "#B23A2A" },
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <div className="p-6 md:p-8 space-y-6 md:space-y-8">

        {/* Header */}
        <FadeIn y={20}>
          <div>
            <p
              className="text-[11px] uppercase tracking-[0.2em] font-semibold mb-2"
              style={{ color: "var(--ink2)" }}
            >
              Overview
            </p>
            <h1
              className="text-3xl md:text-4xl font-extrabold tracking-tight"
              style={{ color: "var(--ink)" }}
            >
              Dashboard
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--ink2)" }}>
              Welcome back to your store overview
            </p>
          </div>
        </FadeIn>

        {/* Stats Grid */}
        <StaggerChildren
          stagger={0.06}
          y={20}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4"
          selector=":scope > a"
        >
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="p-4 md:p-5 rounded-2xl transition-all duration-300 hover:-translate-y-1 group"
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--line)",
                  boxShadow: "var(--shadow)",
                }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-110"
                  style={{ background: stat.iconBg }}
                >
                  <Icon className="w-4 h-4" style={{ color: stat.iconColor }} />
                </div>
                <p
                  className="text-[10px] uppercase tracking-[0.18em] mb-1 truncate"
                  style={{ color: "var(--ink2)" }}
                >
                  {stat.label}
                </p>
                <p
                  className="text-xl md:text-2xl font-bold tabular-nums truncate"
                  style={{ color: "var(--ink)" }}
                >
                  {stat.value}
                </p>
              </Link>
            );
          })}
        </StaggerChildren>

        {/* Two-Column Layout */}
        <div className="grid lg:grid-cols-2 gap-4 md:gap-6">
          {/* Recent Orders */}
          <FadeIn y={20} delay={0.15}>
            <div
              className="rounded-2xl p-6 md:p-8 h-full"
              style={{
                background: "var(--card)",
                border: "1px solid var(--line)",
                boxShadow: "var(--shadow)",
              }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: "rgba(13,43,32,0.08)" }}
                  >
                    <ShoppingCart className="w-4 h-4" style={{ color: "var(--ink)" }} />
                  </div>
                  <h2
                    className="text-lg md:text-xl font-bold tracking-tight"
                    style={{ color: "var(--ink)" }}
                  >
                    Recent Orders
                  </h2>
                </div>
                <Link
                  href="/admin/orders"
                  className="text-xs flex items-center gap-1 group transition-colors duration-200"
                  style={{ color: "var(--ink2)" }}
                >
                  View all
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>
              </div>

              {recentOrders?.length ? (
                <div className="space-y-1">
                  {recentOrders.map((order) => {
                    const sc = statusColors[order.status] ?? { bg: "rgba(13,43,32,0.06)", color: "var(--ink2)" };
                    return (
                      <Link
                        key={order.order_number}
                        href="/admin/orders"
                        className="flex justify-between items-center py-3.5 px-3 -mx-3 rounded-lg transition-colors duration-200 group"
                        style={{ borderBottom: "1px solid var(--line)" }}
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            className="font-mono font-medium text-sm group-hover:underline underline-offset-4 transition truncate"
                            style={{ color: "var(--ink)" }}
                          >
                            {order.order_number}
                          </p>
                          <p className="text-xs mt-0.5 truncate" style={{ color: "var(--ink2)" }}>
                            {order.guest_email}
                          </p>
                        </div>
                        <div className="text-right shrink-0 ml-3">
                          <p className="font-semibold text-sm tabular-nums" style={{ color: "var(--ink)" }}>
                            Tk{order.total}
                          </p>
                          <span
                            className="inline-block mt-0.5 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-medium"
                            style={{ background: sc.bg, color: sc.color }}
                          >
                            {order.status}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: "var(--bg2)" }}
                  >
                    <ShoppingCart className="w-6 h-6" style={{ color: "var(--ink2)", opacity: 0.5 }} />
                  </div>
                  <p className="text-sm" style={{ color: "var(--ink2)" }}>No orders yet</p>
                </div>
              )}
            </div>
          </FadeIn>

          {/* Low Stock Alert */}
          <FadeIn y={20} delay={0.2}>
            <div
              className="rounded-2xl p-6 md:p-8 h-full"
              style={{
                background: "var(--card)",
                border: "1px solid var(--line)",
                boxShadow: "var(--shadow)",
              }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: "rgba(242,194,50,0.18)" }}
                  >
                    <AlertTriangle className="w-4 h-4" style={{ color: "#7A5C00" }} />
                  </div>
                  <h2
                    className="text-lg md:text-xl font-bold tracking-tight"
                    style={{ color: "var(--ink)" }}
                  >
                    Low Stock Alert
                  </h2>
                </div>
                <Link
                  href="/admin/inventory?filter=low"
                  className="text-xs flex items-center gap-1 group transition-colors duration-200"
                  style={{ color: "var(--ink2)" }}
                >
                  Manage
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>
              </div>

              {lowStockVariants?.length ? (
                <div className="space-y-1">
                  {(lowStockVariants as any[]).map((v) => (
                    <div
                      key={v.id}
                      className="flex justify-between items-center py-3.5 px-3 -mx-3 rounded-lg transition-colors duration-200"
                      style={{ borderBottom: "1px solid var(--line)" }}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate" style={{ color: "var(--ink)" }}>
                          {v.products?.name}
                        </p>
                        {v.sku && (
                          <p className="text-xs font-mono mt-0.5 truncate" style={{ color: "var(--ink2)" }}>
                            {v.sku}
                          </p>
                        )}
                      </div>
                      <span
                        className="shrink-0 ml-3 inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums px-2.5 py-1 rounded-full"
                        style={
                          v.stock_quantity === 0
                            ? { background: "rgba(178,58,42,0.12)", color: "#B23A2A" }
                            : { background: "rgba(242,194,50,0.18)", color: "#7A5C00" }
                        }
                      >
                        <Boxes className="w-3 h-3" />
                        {v.stock_quantity} left
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: "rgba(14,90,59,0.08)" }}
                  >
                    <Package className="w-6 h-6" style={{ color: "var(--green)" }} />
                  </div>
                  <p className="text-sm" style={{ color: "var(--ink2)" }}>
                    All products well-stocked
                  </p>
                  <p className="text-xs mt-1" style={{ color: "var(--ink2)", opacity: 0.6 }}>
                    No items below the low-stock threshold
                  </p>
                </div>
              )}
            </div>
          </FadeIn>
        </div>

        {/* Quick Actions */}
        <FadeIn y={20} delay={0.25}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <QuickAction
              href="/admin/products/new"
              icon={Package}
              label="Add Product"
              iconBg="rgba(139,74,50,0.12)"
              iconColor="var(--brown)"
            />
            <QuickAction
              href="/admin/orders?status=pending"
              icon={Clock}
              label="Pending Orders"
              iconBg="rgba(242,194,50,0.18)"
              iconColor="#7A5C00"
            />
            <QuickAction
              href="/admin/coupons/new"
              icon={TrendingUp}
              label="New Coupon"
              iconBg="rgba(14,90,59,0.08)"
              iconColor="var(--green)"
            />
            <QuickAction
              href="/admin/analytics"
              icon={TrendingUp}
              label="View Analytics"
              iconBg="rgba(13,43,32,0.08)"
              iconColor="var(--ink)"
            />
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

function QuickAction({
  href,
  icon: Icon,
  label,
  iconBg,
  iconColor,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <Link
      href={href}
      className="p-4 md:p-5 rounded-2xl flex items-center gap-3 transition-all duration-300 hover:-translate-y-0.5 group"
      style={{
        background: "var(--card)",
        border: "1px solid var(--line)",
        boxShadow: "var(--shadow)",
      }}
    >
      <div
        className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
        style={{ background: iconBg }}
      >
        <Icon className="w-4 h-4" style={{ color: iconColor }} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium truncate" style={{ color: "var(--ink)" }}>
          {label}
        </p>
      </div>
      <ArrowRight
        className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300 shrink-0"
        style={{ color: "var(--ink2)" }}
      />
    </Link>
  );
}
