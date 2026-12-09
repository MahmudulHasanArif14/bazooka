import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Megaphone } from "lucide-react";
import PromoOfferForm from "@/components/admin/promo-offer-form";
import FadeIn from "@/components/animation/fade-in";

export default async function EditPromoOfferPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || !["admin", "super_admin"].includes(profile.role)) redirect("/");

  const { data: offer } = await supabase.from("promo_offers").select("*").eq("id", id).single();
  if (!offer) notFound();

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div className="p-6 md:p-8 space-y-6 max-w-3xl">
        <FadeIn y={10}>
          <Link
            href="/admin/promo-offers"
            style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 14, color: "var(--ink2)", textDecoration: "none" }}
            className="group"
          >
            <ArrowLeft style={{ width: 16, height: 16 }} className="group-hover:-translate-x-1 transition" />
            Back to promo offers
          </Link>
        </FadeIn>

        <FadeIn y={20}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
            <div style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 14, background: offer.bg_color, border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Megaphone style={{ width: 20, height: 20, color: offer.text_color }} />
            </div>
            <div>
              <p style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--ink2)", marginBottom: 8 }}>
                Edit
              </p>
              <h1 style={{ font: "700 36px Archivo,sans-serif", color: "var(--ink)", margin: 0, letterSpacing: "-0.02em" }}>
                {offer.title}
              </h1>
              {offer.subtitle && (
                <p style={{ font: "400 14px Archivo,sans-serif", color: "var(--ink2)", marginTop: 8 }}>
                  {offer.subtitle}
                </p>
              )}
            </div>
          </div>
        </FadeIn>

        <FadeIn y={20} delay={0.1}>
          <div style={{ padding: "24px", borderRadius: 16, background: "var(--card)", border: "1px solid var(--line)" }}>
            <PromoOfferForm offer={offer} />
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
