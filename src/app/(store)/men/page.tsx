import { createClient } from "@/lib/supabase/server";
import { ProductGrid } from "@/components/products/product-grid";
import BreadcrumbJsonLd from "@/components/seo/breadcrumb-json-ld";
import FadeIn from "@/components/animation/fade-in";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Men's Bags & Packs | Bazooka Bagz",
  description:
    "Shop rugged waxed canvas backpacks, weekenders, and briefcases for men. Handcrafted in Dhaka.",
  alternates: { canonical: "/men" },
};

export const revalidate = 120;

export default async function MenPage() {
  const supabase = await createClient();

  const { data: products } = await supabase
    .from("products")
    .select(
      `
      id, name, slug, base_price, compare_at_price, featured,
      product_images(image_url, is_primary),
      product_variants(id, price, stock_quantity, color_hex, color_name)
    `,
    )
    .in("gender", ["men", "unisex"])
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  const productCount = products?.length || 0;

  return (
    <div
      className="min-h-screen relative"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Men", url: "/men" },
        ]}
      />

      <div
        className="relative mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16"
        style={{ maxWidth: 1440 }}
      >
        <FadeIn y={20}>
          <div
            className="mb-12 md:mb-16 pb-8"
            style={{ borderBottom: "1px solid var(--line)" }}
          >
            <span
              className="text-xs uppercase font-semibold tracking-widest block mb-2"
              style={{ color: "var(--ink2)" }}
            >
              Collection
            </span>

            <h1
              className="uppercase mb-4"
              style={{
                fontWeight: 800,
                fontStretch: "125%",
                fontSize: "clamp(34px, 4.5vw, 64px)",
                lineHeight: 1,
                letterSpacing: "-0.035em",
              }}
            >
              Men&apos;s Collection
            </h1>

            <p
              className="max-w-2xl text-base leading-relaxed mb-6"
              style={{ color: "var(--ink2)" }}
            >
              Rugged packs, commuter rucksacks, and padded laptop bags built for work and travel.
            </p>

            <div
              className="flex items-center gap-3 text-xs"
              style={{ color: "var(--ink2)" }}
            >
              <span>
                {productCount} {productCount === 1 ? "piece" : "pieces"}
              </span>
              <span className="w-6 h-px" style={{ background: "var(--line)" }} />
              <span>Solid brass hardware</span>
            </div>
          </div>
        </FadeIn>

        {productCount > 0 ? (
          <ProductGrid products={products || []} />
        ) : (
          <FadeIn y={20}>
            <div
              className="text-center py-24 rounded-2xl"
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
      </div>
    </div>
  );
}
