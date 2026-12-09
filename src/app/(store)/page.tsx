import { createClient } from "@/lib/supabase/server";
import Image from "next/image";
import Link from "next/link";
import { ProductGrid } from "@/components/products/product-grid";
import SplitHero from "@/components/store/split-hero";
import PromoOffersSection from "@/components/store/promo-offers-section";
import FadeIn from "@/components/animation/fade-in";
import StaggerChildren from "@/components/animation/stagger-children";
import { Pagination } from "@/components/ui/pagination";
import { ArrowRight } from "lucide-react";

const PAGE_SIZE = 12;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const supabase = await createClient();
  const { page } = await searchParams;

  const currentPage = Math.max(1, parseInt(page || "1", 10) || 1);
  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const PRODUCT_FIELDS = `
      id, name, slug, base_price, compare_at_price, featured,
      product_images(image_url, is_primary),
      product_variants(id, price, stock_quantity, color_hex, color_name)
    `;

  const [
    { data: categories },
    { data: bestSellers },
    { data: newArrivals },
    { data: allProducts, count: totalProducts },
    { data: promoOffers },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, image_url, sort_order")
      .eq("is_active", true)
      .order("sort_order"),
    supabase
      .from("products")
      .select(PRODUCT_FIELDS)
      .eq("featured", true)
      .eq("is_active", true)
      .limit(4),
    supabase
      .from("products")
      .select(PRODUCT_FIELDS)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(4),
    supabase
      .from("products")
      .select(PRODUCT_FIELDS, { count: "exact" })
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .range(from, to),
    supabase
      .from("promo_offers")
      .select("id, badge_text, title, subtitle, description, promo_code, cta_text, cta_link, image_url, bg_color, text_color")
      .eq("is_active", true)
      .order("sort_order")
      .order("created_at", { ascending: false }),
  ]);

  const totalCount = totalProducts || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div
      className="min-h-screen relative"
      style={{
        background: "var(--bg)",
        color: "var(--ink)",
      }}
    >
      {/* ============================================================ */}
      {/* 1. HERO SECTION */}
      {/* ============================================================ */}
      <SplitHero />

      {/* ============================================================ */}
      {/* 2. SHOP BY CATEGORY */}
      {/* ============================================================ */}
      {categories && categories.length > 0 && (
        <section
          style={{
            maxWidth: 1440,
            margin: "0 auto",
            padding: "clamp(56px, 8vw, 112px) clamp(16px, 4vw, 56px) 0",
          }}
        >
          <FadeIn y={30}>
            <div className="flex items-end justify-between gap-6 flex-wrap mb-7">
              <h2
                className="uppercase"
                style={{
                  fontWeight: 800,
                  fontStretch: "125%",
                  fontSize: "clamp(30px, 3.6vw, 52px)",
                  lineHeight: 1,
                  letterSpacing: "-0.035em",
                }}
              >
                Shop by Category
              </h2>
              <Link
                href="/products"
                className="flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: "var(--ink)" }}
              >
                View all collections
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>

          <StaggerChildren
            stagger={0.08}
            y={24}
            className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4"
            selector=":scope > a"
          >
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="group relative block overflow-hidden transition-all duration-300 hover:-translate-y-1"
                style={{
                  aspectRatio: "3/4",
                  borderRadius: 22,
                  background: "var(--card)",
                  border: "1px solid var(--line)",
                }}
              >
                <Image
                  src={
                    cat.image_url ||
                    "/Minimalist Beige Canvas Tote Bag.png"
                  }
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Glass label at bottom per prototype spec */}
                <div
                  className="absolute left-2.5 right-2.5 bottom-2.5 flex items-center justify-between gap-2 p-3 transition-all duration-300 group-hover:shadow-md"
                  style={{
                    borderRadius: 16,
                    background: "var(--glass)",
                    backdropFilter: "blur(16px)",
                    WebkitBackdropFilter: "blur(16px)",
                    color: "var(--ink)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <span className="flex flex-col">
                    <span
                      style={{
                        fontWeight: 800,
                        fontSize: 14,
                        fontStretch: "118%",
                        textTransform: "uppercase",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {cat.name}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: "var(--ink2)",
                        fontWeight: 500,
                      }}
                    >
                      Explore
                    </span>
                  </span>
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:translate-x-1"
                    style={{
                      background: "var(--ink)",
                      color: "var(--bg)",
                    }}
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </StaggerChildren>
        </section>
      )}

      {/* ============================================================ */}
      {/* 3. BEST SELLERS */}
      {/* ============================================================ */}
      <section
        style={{
          maxWidth: 1440,
          margin: "0 auto",
          padding: "clamp(56px, 8vw, 112px) clamp(16px, 4vw, 56px) 0",
        }}
      >
        <FadeIn y={30}>
          <div className="flex items-end justify-between gap-6 flex-wrap mb-7">
            <h2
              className="uppercase"
              style={{
                fontWeight: 800,
                fontStretch: "125%",
                fontSize: "clamp(30px, 3.6vw, 52px)",
                lineHeight: 1,
                letterSpacing: "-0.035em",
              }}
            >
              Best Sellers
            </h2>
            <Link
              href="/products?sort=popular"
              className="flex items-center gap-2 text-sm font-semibold hover:underline"
              style={{ color: "var(--ink)" }}
            >
              Shop all best sellers
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </FadeIn>

        <ProductGrid products={bestSellers || []} />
      </section>

      {/* ============================================================ */}
      {/* 4. OFFERS & PROMOTIONS */}
      {/* ============================================================ */}
      {promoOffers && promoOffers.length > 0 && (
        <PromoOffersSection offers={promoOffers} />
      )}

      {/* ============================================================ */}
      {/* 5. PROMOTIONAL BANNER (BROWN / MUSTARD CARD) */}
      {/* ============================================================ */}
      <section
        style={{
          maxWidth: 1440,
          margin: "0 auto",
          padding: "clamp(56px, 8vw, 112px) clamp(16px, 4vw, 56px) 0",
        }}
      >
        <FadeIn y={30}>
          <div
            className="grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-sm"
            style={{
              borderRadius: 28,
              background: "var(--brown)",
              color: "#F6EFE6",
            }}
          >
            <div
              className="flex flex-col justify-center gap-5"
              style={{ padding: "clamp(28px, 5vw, 64px)" }}
            >
              <span
                style={{
                  color: "var(--mustard)",
                  fontWeight: 700,
                  fontSize: 12,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                }}
              >
                Waxed Canvas Edition
              </span>
              <h2
                className="uppercase"
                style={{
                  color: "var(--mustard)",
                  fontWeight: 800,
                  fontStretch: "125%",
                  fontSize: "clamp(32px, 4.4vw, 60px)",
                  lineHeight: 0.96,
                  letterSpacing: "-0.035em",
                }}
              >
                Built for heavy rain & daily rides
              </h2>
              <p
                style={{
                  font: "400 16px/1.55 var(--font-archivo), sans-serif",
                  maxWidth: 440,
                  color: "#F4EFE6",
                }}
              >
                Custom paraffin wax finish repels monsoons. Solid hand-cast brass hardware that only looks better with time. Crafted right here in Dhaka.
              </p>
              <Link
                href="/products"
                className="self-start flex items-center gap-2.5 transition-transform duration-150 active:scale-[0.97]"
                style={{
                  height: 52,
                  padding: "0 26px",
                  borderRadius: 999,
                  background: "var(--mustard)",
                  color: "#2A1A10",
                  font: "700 15px var(--font-archivo), sans-serif",
                }}
              >
                Discover the Line
                <ArrowRight className="w-[18px] h-[18px]" />
              </Link>
            </div>

            <div className="relative min-h-[320px] md:min-h-[420px]">
              <Image
                src="/Product Model with 3D Bazooka Bagz.png"
                alt="Bazooka Bags in action"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ============================================================ */}
      {/* 5. NEW ARRIVALS */}
      {/* ============================================================ */}
      {newArrivals && newArrivals.length > 0 && (
        <section
          style={{
            maxWidth: 1440,
            margin: "0 auto",
            padding: "clamp(56px, 8vw, 112px) clamp(16px, 4vw, 56px) 0",
          }}
        >
          <FadeIn y={30}>
            <div className="flex items-end justify-between gap-6 flex-wrap mb-7">
              <h2
                className="uppercase"
                style={{
                  fontWeight: 800,
                  fontStretch: "125%",
                  fontSize: "clamp(30px, 3.6vw, 52px)",
                  lineHeight: 1,
                  letterSpacing: "-0.035em",
                }}
              >
                New Arrivals
              </h2>
              <Link
                href="/products?sort=newest"
                className="flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: "var(--ink)" }}
              >
                See all new drops
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>

          <ProductGrid products={newArrivals} />
        </section>
      )}

      {/* ============================================================ */}
      {/* 6. BRAND EDITORIAL SECTION */}
      {/* ============================================================ */}
      <section
        style={{
          maxWidth: 1440,
          margin: "0 auto",
          padding: "clamp(56px, 8vw, 112px) clamp(16px, 4vw, 56px) 0",
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 items-center">
          <FadeIn y={30} className="relative aspect-[4/5] rounded-[28px] overflow-hidden" style={{ background: "var(--card)", border: "1px solid var(--line)" }}>
            <Image
              src="/Waxing Green Canvas in a Workshop.png"
              alt="Waxing green canvas in the Bazooka Bagz Dhaka workshop"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </FadeIn>

          <FadeIn y={30} delay={0.15}>
            <div className="flex flex-col gap-5 max-w-lg">
              <span
                style={{
                  color: "var(--brown)",
                  fontWeight: 700,
                  fontSize: 12,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                }}
              >
                Workshop Philosophy
              </span>
              <h2
                className="uppercase"
                style={{
                  fontWeight: 800,
                  fontStretch: "125%",
                  fontSize: "clamp(32px, 4.4vw, 60px)",
                  lineHeight: 0.96,
                  letterSpacing: "-0.035em",
                }}
              >
                Built for the commute you actually have
              </h2>
              <p
                style={{
                  font: "400 17px/1.6 var(--font-archivo), sans-serif",
                  color: "var(--ink2)",
                }}
              >
                Rickshaw rides, rooftop drizzle, laptop and thermos in the same bag. We pattern-cut every bag by hand in our Dhaka studio and road-test each design through real alleyways and wet asphalt.
              </p>
              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2.5 transition-transform duration-150 active:scale-[0.97]"
                  style={{
                    height: 52,
                    padding: "0 26px",
                    borderRadius: 999,
                    background: "var(--ink)",
                    color: "var(--bg)",
                    font: "600 15px var(--font-archivo), sans-serif",
                  }}
                >
                  Read Our Story
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. ALL PRODUCTS — PAGINATED */}
      {/* ============================================================ */}
      <section
        style={{
          maxWidth: 1440,
          margin: "0 auto",
          padding: "clamp(56px, 8vw, 112px) clamp(16px, 4vw, 56px) 0",
        }}
      >
        <FadeIn y={30}>
          <div className="text-center mb-12">
            <h2
              className="uppercase"
              style={{
                fontWeight: 800,
                fontStretch: "125%",
                fontSize: "clamp(30px, 3.6vw, 52px)",
                lineHeight: 1,
                letterSpacing: "-0.035em",
              }}
            >
              All Products
            </h2>
            <p className="mt-3 text-sm md:text-base" style={{ color: "var(--ink2)" }}>
              {totalCount} {totalCount === 1 ? "piece" : "pieces"} handcrafted in small batches
            </p>
          </div>
        </FadeIn>

        {totalCount > 0 ? (
          <>
            <ProductGrid products={allProducts || []} />

            <div className="mt-12">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                basePath="/"
              />
            </div>
          </>
        ) : (
          <FadeIn y={20}>
            <div
              className="text-center py-20 rounded-2xl"
              style={{
                border: "1px solid var(--line)",
                background: "var(--card)",
              }}
            >
              <p className="mb-2 font-medium" style={{ color: "var(--ink)" }}>No products yet</p>
              <p className="text-xs" style={{ color: "var(--ink2)" }}>
                New batches are made regularly — check back soon.
              </p>
            </div>
          </FadeIn>
        )}
      </section>
    </div>
  );
}
