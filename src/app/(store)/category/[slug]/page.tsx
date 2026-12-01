import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/products/product-grid";
import type { Metadata } from "next";
import BreadcrumbJsonLd from "@/components/seo/breadcrumb-json-ld";
import FadeIn from "@/components/animation/fade-in";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const supabase = await createClient();
  const { slug } = await params;

  const { data: category } = await supabase
    .from("categories")
    .select("name, description")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!category) return { title: "Category not found" };

  return {
    title: `${category.name} | Bazooka Bagz`,
    description:
      category.description ||
      `Shop handcrafted waxed canvas ${category.name.toLowerCase()} at Bazooka Bagz. Built in Dhaka.`,
    alternates: {
      canonical: `/category/${slug}`,
    },
  };
}

export const revalidate = 120;

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const supabase = await createClient();
  const { slug } = await params;

  const { data: category } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!category) notFound();

  const { data: products } = await supabase
    .from("products")
    .select(
      `
      id, name, slug, base_price, compare_at_price, featured,
      product_images(image_url, is_primary),
      product_variants(id, price, stock_quantity, color_hex, color_name)
    `,
    )
    .eq("category_id", category.id)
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
          { name: "Products", url: "/products" },
          { name: category.name, url: `/category/${category.slug}` },
        ]}
      />

      <div
        className="relative mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16"
        style={{ maxWidth: 1440 }}
      >
        {/* CATEGORY HERO */}
        <FadeIn y={20}>
          <div
            className="mb-12 md:mb-16 pb-8"
            style={{ borderBottom: "1px solid var(--line)" }}
          >
            <p
              className="text-xs uppercase font-semibold tracking-wider mb-2"
              style={{ color: "var(--ink2)" }}
            >
              Collection
            </p>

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
              {category.name}
            </h1>

            {category.description && (
              <p
                className="max-w-2xl text-base leading-relaxed mb-6"
                style={{ color: "var(--ink2)" }}
              >
                {category.description}
              </p>
            )}

            <div
              className="flex items-center gap-3 text-xs"
              style={{ color: "var(--ink2)" }}
            >
              <span>
                {productCount} {productCount === 1 ? "product" : "products"}
              </span>
              <span className="w-6 h-px" style={{ background: "var(--line)" }} />
              <span>Handcrafted in Dhaka</span>
            </div>
          </div>
        </FadeIn>

        {/* PRODUCT GRID */}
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
              <p className="mb-2 font-medium" style={{ color: "var(--ink)" }}>
                No products in this collection yet
              </p>
              <p className="text-xs" style={{ color: "var(--ink2)" }}>
                Check back soon — new pieces are hand-cut regularly.
              </p>
            </div>
          </FadeIn>
        )}
      </div>
    </div>
  );
}
