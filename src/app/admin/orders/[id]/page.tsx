import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import {
  Package,
  User,
  MapPin,
  Phone,
  Mail,
  ShoppingBag,
  Receipt,
} from "lucide-react";
import OrderStatusUpdater from "./status-updater";
import FadeIn from "@/components/animation/fade-in";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createClient();
  const { id } = await params;

  const { data: order } = await supabase
    .from("orders")
    .select("*, order_items(*), order_addresses(*)")
    .eq("id", id)
    .single();

  if (!order) notFound();

  const address = order.order_addresses?.[0];

  const cardStyle: React.CSSProperties = {
    background: "var(--bg)",
    border: "1px solid var(--line)",
    borderRadius: 18,
    padding: "24px",
  };

  const iconContainerStyle: React.CSSProperties = {
    width: 36,
    height: 36,
    flexShrink: 0,
    borderRadius: 10,
    background: "var(--bg2)",
    border: "1px solid var(--line)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }} className="relative">
      <div className="p-6 md:p-8 space-y-6 max-w-5xl">
        {/* HEADER */}
        <FadeIn y={20}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "4px 12px", borderRadius: 999, background: "var(--bg2)", border: "1px solid var(--line)", marginBottom: 12 }}>
                <Package style={{ width: 12, height: 12, color: "var(--ink2)" }} />
                <span style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.25em", color: "var(--ink2)" }}>
                  Order
                </span>
              </div>
              <h1 style={{ font: "700 36px 'Courier New',monospace", color: "var(--ink)", margin: 0, letterSpacing: "-0.02em" }}>
                {order.order_number}
              </h1>
              <p style={{ font: "400 14px Archivo,sans-serif", color: "var(--ink2)", marginTop: 8 }}>
                Placed on{" "}
                {new Date(order.created_at).toLocaleString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <OrderStatusUpdater
              orderId={order.id}
              currentStatus={order.status}
            />
          </div>
        </FadeIn>

        {/* CUSTOMER + ADDRESS */}
        <div className="grid md:grid-cols-2 gap-4 md:gap-6">
          {/* Customer */}
          <FadeIn y={20} delay={0.1}>
            <div style={{ ...cardStyle, height: "100%" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <div style={iconContainerStyle}>
                  <User style={{ width: 16, height: 16, color: "var(--ink2)" }} />
                </div>
                <h2 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>Customer</h2>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <p style={{ font: "500 14px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>
                  {address?.full_name || "—"}
                </p>
                {order.guest_email && (
                  <p style={{ display: "flex", alignItems: "center", gap: 8, font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>
                    <Mail style={{ width: 14, height: 14, color: "var(--ink2)", flexShrink: 0 }} />
                    <span style={{ wordBreak: "break-all" }}>{order.guest_email}</span>
                  </p>
                )}
                {order.guest_phone && (
                  <p style={{ display: "flex", alignItems: "center", gap: 8, font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>
                    <Phone style={{ width: 14, height: 14, color: "var(--ink2)", flexShrink: 0 }} />
                    {order.guest_phone}
                  </p>
                )}
              </div>
            </div>
          </FadeIn>

          {/* Delivery Address */}
          <FadeIn y={20} delay={0.15}>
            <div style={{ ...cardStyle, height: "100%" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <div style={iconContainerStyle}>
                  <MapPin style={{ width: 16, height: 16, color: "var(--ink2)" }} />
                </div>
                <h2 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>Delivery Address</h2>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6, font: "400 13px Archivo,sans-serif", color: "var(--ink2)" }}>
                <p style={{ color: "var(--ink)", margin: 0 }}>{address?.address_line1}</p>
                <p style={{ margin: 0 }}>
                  {address?.city}
                  {address?.postal_code && `, ${address.postal_code}`}
                </p>
                {address?.delivery_notes && (
                  <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", fontStyle: "italic", margin: "12px 0 0", paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                    Note: {address.delivery_notes}
                  </p>
                )}
              </div>
            </div>
          </FadeIn>
        </div>

        {/* ORDER ITEMS */}
        <FadeIn y={20} delay={0.2}>
          <div style={{ ...cardStyle, padding: "24px 28px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
              <div style={iconContainerStyle}>
                <ShoppingBag style={{ width: 16, height: 16, color: "var(--ink2)" }} />
              </div>
              <h2 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>
                Order Items ({order.order_items?.length || 0})
              </h2>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {order.order_items?.map((item: any, idx: number) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    gap: 16,
                    padding: "16px 0",
                    borderBottom: idx < (order.order_items?.length ?? 0) - 1 ? "1px solid var(--line)" : "none",
                  }}
                >
                  <div style={{ position: "relative", width: 64, height: 64, borderRadius: 10, overflow: "hidden", background: "var(--bg2)", flexShrink: 0, border: "1px solid var(--line)" }}>
                    {item.product_image_url ? (
                      <Image
                        src={item.product_image_url}
                        alt={item.product_name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Package style={{ width: 24, height: 24, color: "var(--ink2)" }} />
                      </div>
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {item.product_name}
                    </p>
                    {item.variant_name && (
                      <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "2px 0 0" }}>
                        {item.variant_name}
                      </p>
                    )}
                    {item.sku && (
                      <p style={{ font: "400 11px 'Courier New',monospace", color: "var(--ink2)", margin: "4px 0 0" }}>
                        SKU: {item.sku}
                      </p>
                    )}
                    <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "6px 0 0", fontVariantNumeric: "tabular-nums" }}>
                      Tk{item.unit_price} × {item.quantity}
                    </p>
                  </div>

                  <p style={{ font: "600 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", margin: 0 }}>
                    Tk{item.line_total}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* TOTALS */}
        <FadeIn y={20} delay={0.25}>
          <div style={{ ...cardStyle, padding: "24px 28px", maxWidth: 400, marginLeft: "auto" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={iconContainerStyle}>
                <Receipt style={{ width: 16, height: 16, color: "var(--ink2)" }} />
              </div>
              <h2 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>Order Summary</h2>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", font: "400 13px Archivo,sans-serif" }}>
                <span style={{ color: "var(--ink2)" }}>Subtotal</span>
                <span style={{ color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>Tk{order.subtotal}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", font: "400 13px Archivo,sans-serif" }}>
                <span style={{ color: "var(--ink2)" }}>Delivery</span>
                <span style={{ color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                  {Number(order.delivery_fee) === 0 ? "FREE" : `Tk${order.delivery_fee}`}
                </span>
              </div>
              {Number(order.discount) > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", font: "400 13px Archivo,sans-serif" }}>
                  <span style={{ color: "#0E5A3B" }}>Discount</span>
                  <span style={{ color: "#0E5A3B", fontVariantNumeric: "tabular-nums" }}>-Tk{order.discount}</span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", font: "700 16px Archivo,sans-serif", paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                <span style={{ color: "var(--ink)" }}>Total</span>
                <span style={{ color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>Tk{order.total}</span>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
