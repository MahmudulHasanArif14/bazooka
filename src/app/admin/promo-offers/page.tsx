import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Megaphone, Plus, Pencil, Eye, EyeOff } from "lucide-react";
import FadeIn from "@/components/animation/fade-in";
import StaggerChildren from "@/components/animation/stagger-children";
import { deletePromoOffer, togglePromoOfferActive } from "@/actions/promo-offers";

export default async function PromoOffersAdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || !["admin", "super_admin"].includes(profile.role)) redirect("/");

  const { data: offers } = await supabase
    .from("promo_offers")
    .select("*")
    .order("sort_order")
    .order("created_at", { ascending: false });

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div className="p-6 md:p-8 space-y-6 max-w-5xl">

        {/* HEADER */}
        <FadeIn y={20}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
              <div style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 14, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Megaphone style={{ width: 20, height: 20, color: "var(--ink2)" }} />
              </div>
              <div>
                <p style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--ink2)", marginBottom: 4 }}>
                  Marketing
                </p>
                <h1 style={{ font: "700 32px Archivo,sans-serif", color: "var(--ink)", margin: 0, letterSpacing: "-0.02em" }}>
                  Promo Offers
                </h1>
                <p style={{ font: "400 14px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
                  {offers?.length || 0} offer{(offers?.length || 0) !== 1 ? "s" : ""} — shown as cards on the homepage
                </p>
              </div>
            </div>

            <Link
              href="/admin/promo-offers/new"
              style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                height: 42, padding: "0 20px", borderRadius: 11,
                background: "var(--ink)", color: "var(--bg)",
                font: "600 14px Archivo,sans-serif", textDecoration: "none",
              }}
            >
              <Plus style={{ width: 16, height: 16 }} />
              New offer
            </Link>
          </div>
        </FadeIn>

        {/* LIST */}
        {offers && offers.length > 0 ? (
          <StaggerChildren stagger={0.05} y={16} className="space-y-3" selector=":scope > div">
            {offers.map((offer) => (
              <div
                key={offer.id}
                style={{
                  display: "flex", alignItems: "center", gap: 16,
                  padding: "14px 18px", borderRadius: 14,
                  background: "var(--card)", border: "1px solid var(--line)",
                }}
              >
                {/* Color swatch */}
                <div
                  style={{
                    width: 40, height: 40, flexShrink: 0,
                    borderRadius: 10, background: offer.bg_color,
                    border: "1px solid var(--line)",
                    ...(offer.image_url ? { backgroundImage: `url(${offer.image_url})`, backgroundSize: "cover", backgroundPosition: "center" } : {}),
                  }}
                />

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <span style={{ font: "700 15px Archivo,sans-serif", color: "var(--ink)", letterSpacing: "-0.01em" }}>
                      {offer.title}
                    </span>
                    {offer.badge_text && (
                      <span style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", padding: "2px 8px", borderRadius: 999, background: "var(--bg2)", color: "var(--ink2)", border: "1px solid var(--line)" }}>
                        {offer.badge_text}
                      </span>
                    )}
                    {!offer.is_active && (
                      <span style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", padding: "2px 8px", borderRadius: 999, background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca" }}>
                        Hidden
                      </span>
                    )}
                  </div>
                  <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {offer.subtitle || offer.description || offer.cta_link}
                    {offer.promo_code && <> · <span style={{ fontFamily: "monospace", fontWeight: 600 }}>{offer.promo_code}</span></>}
                  </p>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                  {/* Toggle active */}
                  <form action={async () => { "use server"; await togglePromoOfferActive(offer.id, !offer.is_active); }}>
                    <button
                      type="submit"
                      title={offer.is_active ? "Hide offer" : "Show offer"}
                      style={{ width: 36, height: 36, borderRadius: 9, border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink2)", display: "grid", placeItems: "center", cursor: "pointer" }}
                    >
                      {offer.is_active ? <Eye style={{ width: 15, height: 15 }} /> : <EyeOff style={{ width: 15, height: 15 }} />}
                    </button>
                  </form>

                  {/* Edit */}
                  <Link
                    href={`/admin/promo-offers/${offer.id}`}
                    style={{ width: 36, height: 36, borderRadius: 9, border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink2)", display: "grid", placeItems: "center", textDecoration: "none" }}
                    title="Edit"
                  >
                    <Pencil style={{ width: 15, height: 15 }} />
                  </Link>

                  {/* Delete */}
                  <form action={async () => { "use server"; await deletePromoOffer(offer.id); }}>
                    <button
                      type="submit"
                      title="Delete"
                      onClick={(e) => { if (!confirm("Delete this offer?")) e.preventDefault(); }}
                      style={{ width: 36, height: 36, borderRadius: 9, border: "1px solid #fecaca", background: "#fef2f2", color: "#b91c1c", display: "grid", placeItems: "center", cursor: "pointer" }}
                    >
                      ×
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </StaggerChildren>
        ) : (
          <FadeIn y={20} delay={0.1}>
            <div style={{ padding: "60px 24px", textAlign: "center", borderRadius: 16, border: "1px dashed var(--line)", background: "var(--card)" }}>
              <Megaphone style={{ width: 32, height: 32, color: "var(--ink2)", margin: "0 auto 12px" }} />
              <p style={{ font: "600 15px Archivo,sans-serif", color: "var(--ink)", marginBottom: 6 }}>No promo offers yet</p>
              <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", marginBottom: 20 }}>
                Create your first offer — it will appear as a card on the homepage.
              </p>
              <Link
                href="/admin/promo-offers/new"
                style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 40, padding: "0 20px", borderRadius: 10, background: "var(--ink)", color: "var(--bg)", font: "600 14px Archivo,sans-serif", textDecoration: "none" }}
              >
                <Plus style={{ width: 15, height: 15 }} /> Create first offer
              </Link>
            </div>
          </FadeIn>
        )}
      </div>
    </div>
  );
}
