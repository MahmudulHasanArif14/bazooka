import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Ticket } from "lucide-react";
import CouponForm from "@/components/admin/coupon-form";
import FadeIn from "@/components/animation/fade-in";

export default async function EditCouponPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createClient();
  const { id } = await params;

  const { data: coupon } = await supabase
    .from("coupons")
    .select("*")
    .eq("id", id)
    .single();

  if (!coupon) notFound();

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }} className="relative">
      <div className="p-6 md:p-8 space-y-6 max-w-3xl">
        {/* BACK LINK */}
        <FadeIn y={10}>
          <Link
            href="/admin/coupons"
            style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 14, color: "var(--ink2)", textDecoration: "none" }}
            className="group"
          >
            <ArrowLeft style={{ width: 16, height: 16 }} className="group-hover:-translate-x-1 transition" />
            Back to coupons
          </Link>
        </FadeIn>

        {/* HEADER */}
        <FadeIn y={20}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
            <div style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 14, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Ticket style={{ width: 20, height: 20, color: "var(--ink2)" }} />
            </div>
            <div>
              <p style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--ink2)", marginBottom: 8 }}>
                Editing
              </p>
              <h1 style={{ font: "700 36px Archivo,sans-serif", color: "var(--ink)", margin: 0, letterSpacing: "-0.02em" }}>
                Edit Coupon
              </h1>
              <p style={{ font: "400 14px Archivo,sans-serif", color: "var(--ink2)", marginTop: 8 }}>
                Code:{" "}
                <span style={{ fontFamily: "'Courier New',monospace", fontWeight: 600, color: "var(--ink)" }}>
                  {coupon.code}
                </span>
              </p>
            </div>
          </div>
        </FadeIn>

        {/* FORM */}
        <FadeIn y={20} delay={0.1}>
          <CouponForm initialData={coupon} />
        </FadeIn>
      </div>
    </div>
  );
}
