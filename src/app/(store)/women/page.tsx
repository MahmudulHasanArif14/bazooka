import { createClient } from "@/lib/supabase/server";
import { ProductGrid } from "@/components/products/product-grid";
import BreadcrumbJsonLd from "@/components/seo/breadcrumb-json-ld";
import FadeIn from "@/components/animation/fade-in";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Women's Bags & Totes | Bazooka Bagz",
  description:
    "Shop waxed canvas everyday totes, crossbody bags, and backpacks for women. Handcrafted in Dhaka.",
  alternates: { canonical: "/women" },
};

export const revalidate = 120;

export default async function WomenPage() {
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
    .in("gender", ["women", "unisex"])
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
          { name: "Women", url: "/women" },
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
              Women&apos;s Collection
            </h1>

            <p
              className="max-w-2xl text-base leading-relaxed mb-6"
              style={{ color: "var(--ink2)" }}
            >
              Everyday carryalls, shoulder totes, and structured crossbodies built with waxed canvas.
            </p>

            <div
              className="flex items-center gap-3 text-xs"
              style={{ color: "var(--ink2)" }}
            >
              <span>
                {productCount} {productCount === 1 ? "piece" : "pieces"}
              </span>
              <span className="w-6 h-px" style={{ background: "var(--line)" }} />
              <span>Handcrafted in Dhaka</span>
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
                New pieces are added regularly — check back soon.
              </p>
            </div>
          </FadeIn>
        )}
      </div>
    </div>
  );
}
