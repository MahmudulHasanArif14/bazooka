import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Star, CheckCircle2, Clock } from "lucide-react";
import ReviewModerationTable from "./review-table";
import FadeIn from "@/components/animation/fade-in";

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const supabase = await createClient();
  const { filter } = await searchParams;

  let query = supabase
    .from("reviews")
    .select(`
      id, rating, title, comment, is_approved, is_verified_purchase,
      created_at, user_id, product_id,
      products (id, name, slug)
    `)
    .order("created_at", { ascending: false });

  if (filter === "pending") query = query.eq("is_approved", false);
  if (filter === "approved") query = query.eq("is_approved", true);

  const { data: reviewsBase, error } = await query;

  if (error) {
    console.error("[AdminReviews] query error:", error);
  }

  const reviewIds = (reviewsBase || []).map((r) => r.id);
  const userIds = Array.from(new Set((reviewsBase || []).map((r) => r.user_id)));

  let profiles: any[] = [];
  if (userIds.length > 0) {
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, email, avatar_url")
      .in("id", userIds);
    profiles = data || [];
  }
  const profileMap = new Map(profiles.map((p) => [p.id, p]));

  let replies: any[] = [];
  if (reviewIds.length > 0) {
    const { data } = await supabase
      .from("review_replies")
      .select("id, review_id, reply, is_admin_reply, is_visible, created_at, user_id")
      .in("review_id", reviewIds)
      .order("created_at", { ascending: true });
    replies = data || [];
  }

  const reviews = (reviewsBase || []).map((r) => ({
    ...r,
    profiles: profileMap.get(r.user_id) || null,
    review_replies: replies.filter((rp) => rp.review_id === r.id),
  }));

  const { count: totalCount } = await supabase
    .from("reviews")
    .select("*", { count: "exact", head: true });

  const { count: pendingCount } = await supabase
    .from("reviews")
    .select("*", { count: "exact", head: true })
    .eq("is_approved", false);

  const { count: approvedCount } = await supabase
    .from("reviews")
    .select("*", { count: "exact", head: true })
    .eq("is_approved", true);

  const filterCards = [
    {
      label: "All Reviews", value: totalCount || 0, icon: Star,
      href: "/admin/reviews", isActive: !filter,
      iconBg: "rgba(14,90,59,0.10)", iconColor: "#0E5A3B",
      activeBg: "rgba(14,90,59,0.06)", activeBorder: "rgba(14,90,59,0.20)",
    },
    {
      label: "Pending", value: pendingCount || 0, icon: Clock,
      href: "/admin/reviews?filter=pending", isActive: filter === "pending",
      iconBg: "rgba(242,194,50,0.14)", iconColor: "#B8911A",
      activeBg: "rgba(242,194,50,0.08)", activeBorder: "rgba(242,194,50,0.30)",
    },
    {
      label: "Approved", value: approvedCount || 0, icon: CheckCircle2,
      href: "/admin/reviews?filter=approved", isActive: filter === "approved",
      iconBg: "rgba(139,74,50,0.10)", iconColor: "#8B4A32",
      activeBg: "rgba(139,74,50,0.06)", activeBorder: "rgba(139,74,50,0.20)",
    },
  ];

  return (
    <div style={{ padding: "clamp(16px,3vw,32px)", display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <FadeIn y={16}>
        <div>
          <p style={{ font: "500 12px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
            Moderation
          </p>
          <h1 style={{ font: "800 clamp(20px,2.5vw,28px)/1.1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.02em", color: "var(--ink)", margin: 0 }}>
            Reviews
          </h1>
          <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", marginTop: 4 }}>
            Moderate reviews and reply publicly as Bazooka Team
          </p>
        </div>
      </FadeIn>

      {/* Filter Cards */}
      <FadeIn y={16} delay={0.05}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {filterCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                style={{
                  display: "block", padding: "18px 20px", borderRadius: 18,
                  background: card.isActive ? card.activeBg : "var(--bg)",
                  border: `1px solid ${card.isActive ? card.activeBorder : "var(--line)"}`,
                  textDecoration: "none",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <div>
                    <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink2)", marginBottom: 8 }}>
                      {card.label}
                    </p>
                    <p style={{ font: "800 26px/1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.03em", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                      {card.value}
                    </p>
                  </div>
                  <div style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 10, background: card.iconBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon style={{ width: 16, height: 16, color: card.iconColor }} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </FadeIn>

      {/* Table */}
      <FadeIn y={16} delay={0.1}>
        <ReviewModerationTable reviews={reviews as any} />
      </FadeIn>
    </div>
  );
}
