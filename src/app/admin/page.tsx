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
  Plus,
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
      label: "Revenue",
      value: `Tk${totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      iconBg: "rgba(14,90,59,0.10)",
      iconColor: "#0E5A3B",
      href: "/admin/analytics",
    },
    {
      label: "Orders",
      value: String(totalOrders || 0),
      icon: ShoppingCart,
      iconBg: "rgba(13,43,32,0.07)",
      iconColor: "var(--ink)",
      href: "/admin/orders",
    },
    {
      label: "Pending",
      value: String(pendingOrders || 0),
      icon: Clock,
      iconBg: "rgba(242,194,50,0.16)",
      iconColor: "#7A5C00",
      href: "/admin/orders?status=pending",
    },
    {
      label: "Products",
      value: String(totalProducts || 0),
      icon: Package,
      iconBg: "rgba(139,74,50,0.10)",
      iconColor: "var(--brown)",
      href: "/admin/products",
    },
    {
      label: "Customers",
      value: String(totalCustomers || 0),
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
    <div
      style={{
        padding: "clamp(16px,3vw,32px)",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {/* Header */}
      <FadeIn y={16}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span
            style={{
              font: "500 12px Archivo,sans-serif",
              color: "var(--ink2)",
              letterSpacing: "0.01em",
            }}
          >
            Admin / Dashboard
          </span>
          <span
            style={{
              font: "800 20px Archivo,sans-serif",
              fontStretch: "115%",
              letterSpacing: "-0.02em",
              color: "var(--ink)",
              lineHeight: 1.1,
            }}
          >
            Dashboard
          </span>
        </div>
      </FadeIn>

      {/* Stats Grid */}
      <StaggerChildren
        stagger={0.05}
        y={16}
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3"
        selector=":scope > a"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              style={{
                padding: 20,
                borderRadius: 18,
                background: "var(--bg)",
                border: "1px solid var(--line)",
                display: "flex",
                flexDirection: "column",
                gap: 10,
                textDecoration: "none",
                transition: "transform 0.15s ease, box-shadow 0.15s ease",
              }}
              className="group hover:-translate-y-0.5"
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: stat.iconBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "transform 0.2s ease",
                }}
                className="group-hover:scale-110"
              >
                <Icon className="w-[17px] h-[17px]" style={{ color: stat.iconColor }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span
                  style={{
                    font: "800 28px/1 Archivo,sans-serif",
                    fontStretch: "115%",
                    letterSpacing: "-0.03em",
                    fontVariantNumeric: "tabular-nums",
                    color: "var(--ink)",
                  }}
                >
                  {stat.value}
                </span>
                <span
                  style={{
                    font: "500 13px Archivo,sans-serif",
                    color: "var(--ink2)",
                  }}
                >
                  {stat.label}
                </span>
              </div>
            </Link>
          );
        })}
      </StaggerChildren>

      {/* Two-Column Layout */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Recent Orders */}
        <FadeIn y={16} delay={0.1}>
          <div
            style={{
              padding: 22,
              borderRadius: 18,
              background: "var(--bg)",
              border: "1px solid var(--line)",
              height: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 18,
              }}
            >
              <span
                style={{
                  font: "700 16px Archivo,sans-serif",
                  color: "var(--ink)",
                  letterSpacing: "-0.01em",
                }}
              >
                Recent Orders
              </span>
              <Link
                href="/admin/orders"
                style={{
                  font: "500 13px Archivo,sans-serif",
                  color: "var(--ink2)",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
                className="group"
              >
                View all
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-200" />
              </Link>
            </div>

            {recentOrders?.length ? (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {recentOrders.map((order) => {
                  const sc = statusColors[order.status] ?? { bg: "rgba(13,43,32,0.06)", color: "var(--ink2)" };
                  return (
                    <Link
                      key={order.order_number}
                      href="/admin/orders"
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr auto",
                        alignItems: "center",
                        padding: "12px 0",
                        borderBottom: "1px solid var(--line)",
                        textDecoration: "none",
                        gap: 12,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <p
                          style={{
                            font: "600 14px/1.3 Archivo,sans-serif",
                            color: "var(--ink)",
                            fontFamily: "monospace",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {order.order_number}
                        </p>
                        <p
                          style={{
                            font: "400 12px Archivo,sans-serif",
                            color: "var(--ink2)",
                            marginTop: 2,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {order.guest_email}
                        </p>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <p
                          style={{
                            font: "600 14px Archivo,sans-serif",
                            fontVariantNumeric: "tabular-nums",
                            color: "var(--ink)",
                          }}
                        >
                          Tk{order.total}
                        </p>
                        <span
                          style={{
                            display: "inline-block",
                            marginTop: 3,
                            font: "600 10px Archivo,sans-serif",
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                            padding: "2px 8px",
                            borderRadius: 999,
                            background: sc.bg,
                            color: sc.color,
                          }}
                        >
                          {order.status}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "32px 0" }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: "var(--card)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 12px",
                  }}
                >
                  <ShoppingCart className="w-5 h-5" style={{ color: "var(--ink2)", opacity: 0.5 }} />
                </div>
                <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)" }}>No orders yet</p>
              </div>
            )}
          </div>
        </FadeIn>

        {/* Low Stock Alert */}
        <FadeIn y={16} delay={0.15}>
          <div
            style={{
              padding: 22,
              borderRadius: 18,
              background: "var(--bg)",
              border: "1px solid var(--line)",
              height: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 18,
              }}
            >
              <span
                style={{
                  font: "700 16px Archivo,sans-serif",
                  color: "var(--ink)",
                  letterSpacing: "-0.01em",
                }}
              >
                Low Stock Alert
              </span>
              <Link
                href="/admin/inventory?filter=low"
                style={{
                  font: "500 13px Archivo,sans-serif",
                  color: "var(--ink2)",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
                className="group"
              >
                Manage
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-200" />
              </Link>
            </div>

            {lowStockVariants?.length ? (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {(lowStockVariants as any[]).map((v) => (
                  <div
                    key={v.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "12px 0",
                      borderBottom: "1px solid var(--line)",
                      gap: 12,
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p
                        style={{
                          font: "500 14px Archivo,sans-serif",
                          color: "var(--ink)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {v.products?.name}
                      </p>
                      {v.sku && (
                        <p
                          style={{
                            font: "400 12px/1.3 monospace",
                            color: "var(--ink2)",
                            marginTop: 2,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {v.sku}
                        </p>
                      )}
                    </div>
                    <span
                      style={{
                        flexShrink: 0,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        font: "600 12px Archivo,sans-serif",
                        fontVariantNumeric: "tabular-nums",
                        padding: "4px 10px",
                        borderRadius: 999,
                        ...(v.stock_quantity === 0
                          ? { background: "rgba(178,58,42,0.12)", color: "#B23A2A" }
                          : { background: "rgba(242,194,50,0.18)", color: "#7A5C00" }),
                      }}
                    >
                      <Boxes className="w-3 h-3" />
                      {v.stock_quantity} left
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "32px 0" }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: "rgba(14,90,59,0.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 12px",
                  }}
                >
                  <Package className="w-5 h-5" style={{ color: "var(--green)" }} />
                </div>
                <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)" }}>
                  All products well-stocked
                </p>
                <p style={{ font: "400 12px Archivo,sans-serif", color: "var(--ink2)", opacity: 0.6, marginTop: 3 }}>
                  No items below the low-stock threshold
                </p>
              </div>
            )}
          </div>
        </FadeIn>
      </div>

      {/* Quick Actions */}
      <FadeIn y={16} delay={0.2}>
        <div
          style={{
            padding: 22,
            borderRadius: 18,
            background: "var(--bg)",
            border: "1px solid var(--line)",
          }}
        >
          <span
            style={{
              font: "700 16px Archivo,sans-serif",
              color: "var(--ink)",
              letterSpacing: "-0.01em",
              display: "block",
              marginBottom: 14,
            }}
          >
            Quick Actions
          </span>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            {[
              { href: "/admin/products/new", label: "Add Product", icon: Plus },
              { href: "/admin/orders?status=pending", label: "Pending Orders", icon: Clock },
              { href: "/admin/coupons/new", label: "New Coupon", icon: TrendingUp },
              { href: "/admin/analytics", label: "Analytics", icon: TrendingUp },
            ].map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                style={{
                  height: 38,
                  padding: "0 16px",
                  borderRadius: 999,
                  border: "1px solid var(--line)",
                  background: "var(--card)",
                  color: "var(--ink)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  font: "500 14px Archivo,sans-serif",
                  textDecoration: "none",
                  transition: "background 0.15s ease, border-color 0.15s ease",
                }}
                className="hover:border-current"
              >
                <Icon className="w-3.5 h-3.5" style={{ color: "var(--ink2)" }} />
                {label}
              </Link>
            ))}
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
