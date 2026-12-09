import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Star,
  CheckCircle,
  Clock,
  ArrowLeft,
  MessageSquare,
  ArrowRight,
} from "lucide-react";
import FadeIn from "@/components/animation/fade-in";
import StaggerChildren from "@/components/animation/stagger-children";

export default async function MyReviewsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/account/reviews");

  const { data: reviews } = await supabase
    .from("reviews")
    .select(
      `
      id, rating, title, comment, is_approved, created_at,
      products (name, slug)
    `,
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const reviewCount = reviews?.length || 0;

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <div className="relative max-w-3xl mx-auto px-4 py-12 md:py-16 space-y-8">
        {/* ============================================================ */}
        {/* HEADER */}
        {/* ============================================================ */}
        <FadeIn y={20}>
          <div className="pb-8" style={{ borderBottom: "1px solid var(--line)" }}>
            <Link
              href="/account"
              className="inline-flex items-center gap-1 text-sm transition group mb-4"
              style={{ color: "var(--ink2)" }}
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition" />
              Back to account
            </Link>

            <p className="text-[10px] uppercase tracking-[0.3em] mb-3" style={{ color: "var(--ink2)" }}>
              Account
            </p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
              My Reviews
            </h1>
            <p style={{ color: "var(--ink2)" }}>
              {reviewCount} review{reviewCount !== 1 ? "s" : ""} you&apos;ve
              written
            </p>
          </div>
        </FadeIn>

        {/* ============================================================ */}
        {/* REVIEWS LIST */}
        {/* ============================================================ */}
        {reviewCount > 0 ? (
          <StaggerChildren
            stagger={0.08}
            y={20}
            className="space-y-4"
            selector=":scope > div"
          >
            {reviews?.map((review: any) => (
              <div
                key={review.id}
                className="rounded-2xl p-6 transition-all duration-300"
                style={{ background: "var(--card)", border: "1px solid var(--line)" }}
              >
                {/* Header row */}
                <div className="flex justify-between items-start flex-wrap gap-3 mb-3">
                  <Link
                    href={`/products/${review.products?.slug}`}
                    className="font-medium text-sm hover:underline underline-offset-4 transition"
                    style={{ color: "var(--ink)" }}
                  >
                    {review.products?.name}
                  </Link>

                  {review.is_approved ? (
                    <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-green-50 text-green-700 border border-green-200">
                      <CheckCircle className="w-3 h-3" />
                      Published
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-700 border border-yellow-200">
                      <Clock className="w-3 h-3" />
                      Pending
                    </span>
                  )}
                </div>

                {/* Stars */}
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= review.rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>

                {/* Content */}
                {review.title && (
                  <p className="font-semibold text-sm mt-4" style={{ color: "var(--ink)" }}>
                    {review.title}
                  </p>
                )}
                <p className="text-sm mt-2 leading-relaxed whitespace-pre-line" style={{ color: "var(--ink2)" }}>
                  {review.comment}
                </p>

                {/* Date */}
                <p className="text-xs mt-4 pt-4" style={{ color: "var(--ink2)", borderTop: "1px solid var(--line)" }}>
                  Written on{" "}
                  {new Date(review.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            ))}
          </StaggerChildren>
        ) : (
          <FadeIn y={20} delay={0.1}>
            <div className="rounded-2xl p-12 text-center" style={{ background: "var(--card)", border: "1px solid var(--line)" }}>
              <div className="relative inline-flex mb-6">
                <div className="relative w-20 h-20 rounded-3xl flex items-center justify-center" style={{ background: "var(--bg2)", border: "1px solid var(--line)" }}>
                  <MessageSquare className="w-8 h-8" style={{ color: "var(--ink2)" }} />
                </div>
              </div>

              <h2 className="text-2xl md:text-3xl font-bold mb-3">
                No reviews yet
              </h2>

              <p className="text-sm mb-8 max-w-md mx-auto leading-relaxed" style={{ color: "var(--ink2)" }}>
                Share your experience with products you&apos;ve purchased and
                help other shoppers decide.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/account/orders"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-xs tracking-[0.2em] font-medium transition-all duration-300"
                  style={{ border: "1px solid var(--line)", color: "var(--ink2)" }}
                >
                  VIEW ORDERS
                </Link>
                <Link
                  href="/products"
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-xs tracking-[0.2em] font-medium transition-all duration-300"
                  style={{ background: "var(--ink)", color: "var(--bg)" }}
                >
                  BROWSE PRODUCTS
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </Link>
              </div>
            </div>
          </FadeIn>
        )}
      </div>
    </div>
  );
}
