import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Ticket, CheckCircle2, TrendingUp } from "lucide-react";
import CouponTable from "./coupon-table";
import FadeIn from "@/components/animation/fade-in";

export default async function AdminCouponsPage() {
  const supabase = await createClient();

  const { data: coupons } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  const totalCoupons = coupons?.length || 0;
  const activeCoupons = (coupons || []).filter((c) => c.is_active).length;
  const totalRedemptions = (coupons || []).reduce((s, c) => s + (c.used_count || 0), 0);

  const stats = [
    { label: "Total Coupons", value: totalCoupons, icon: Ticket, iconBg: "rgba(14,90,59,0.10)", iconColor: "#0E5A3B" },
    { label: "Active", value: activeCoupons, icon: CheckCircle2, iconBg: "rgba(139,74,50,0.10)", iconColor: "#8B4A32" },
    { label: "Total Uses", value: totalRedemptions, icon: TrendingUp, iconBg: "rgba(242,194,50,0.14)", iconColor: "#B8911A" },
  ];

  return (
    <div style={{ padding: "clamp(16px,3vw,32px)", display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <FadeIn y={16}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
          <div>
            <p style={{ font: "500 12px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
              Promotions
            </p>
            <h1 style={{ font: "800 clamp(20px,2.5vw,28px)/1.1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.02em", color: "var(--ink)", margin: 0 }}>
              Coupons
            </h1>
            <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", marginTop: 4 }}>
              Create and manage discount codes
            </p>
          </div>

          <Link
            href="/admin/coupons/new"
            style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              height: 44, padding: "0 20px", borderRadius: 999,
              background: "var(--ink)", color: "var(--bg)",
              font: "600 11px Archivo,sans-serif", textTransform: "uppercase",
              letterSpacing: "0.1em", textDecoration: "none",
            }}
          >
            <Plus style={{ width: 14, height: 14 }} />
            New Coupon
          </Link>
        </div>
      </FadeIn>

      {/* Stats */}
      <FadeIn y={16} delay={0.05}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} style={{ padding: "18px 20px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <div>
                    <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink2)", marginBottom: 8 }}>
                      {s.label}
                    </p>
                    <p style={{ font: "800 26px/1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.03em", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                      {s.value}
                    </p>
                  </div>
                  <div style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 10, background: s.iconBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon style={{ width: 16, height: 16, color: s.iconColor }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </FadeIn>

      {/* Table */}
      <FadeIn y={16} delay={0.1}>
        <CouponTable coupons={coupons || []} />
      </FadeIn>
    </div>
  );
}
