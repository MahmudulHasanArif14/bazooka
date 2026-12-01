import { createClient } from "@/lib/supabase/server";
import { ProductGrid } from "@/components/products/product-grid";
import FadeIn from "@/components/animation/fade-in";
import Link from "next/link";
import { TrendingDown, TrendingUp, Clock } from "lucide-react";
import BreadcrumbJsonLd from "@/components/seo/breadcrumb-json-ld";
import { Pagination } from "@/components/ui/pagination";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "All Products | Bazooka Bagz",
  description:
    "Explore our complete range of waxed canvas backpacks, totes, crossbodies, and accessories. Built in Dhaka.",
  alternates: { canonical: "/products" },
};

const SORT_OPTIONS = [
  { value: "newest", label: "Newest", icon: Clock },
  { value: "price_asc", label: "Price ↑", icon: TrendingUp },
  { value: "price_desc", label: "Price ↓", icon: TrendingDown },
];

const PAGE_SIZE = 12;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; category?: string; page?: string }>;
}) {
  const supabase = await createClient();
  const { sort = "newest", category, page } = await searchParams;

  const currentPage = Math.max(1, parseInt(page || "1", 10) || 1);
  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("products")
    .select(
      `
      id, name, slug, base_price, compare_at_price, featured,
      categories(name, slug),
      product_images(image_url, is_primary),
      product_variants(id, price, stock_quantity, color_hex, color_name)
    `,
      { count: "exact" },
    )
    .eq("is_active", true);

  if (category) {
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", category)
      .single();

    if (!cat) {
      return (
        <div
          className="min-h-screen flex items-center justify-center px-4"
          style={{ background: "var(--bg)", color: "var(--ink)" }}
        >
          <div className="text-center max-w-md">
            <h2 className="text-2xl font-bold mb-2 uppercase">Category not found</h2>
            <p className="text-sm mb-6" style={{ color: "var(--ink2)" }}>
              The category "{category}" doesn't exist or has been removed.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider"
              style={{ background: "var(--ink)", color: "var(--bg)" }}
            >
              Browse All Products
            </Link>
          </div>
        </div>
      );
    }

    query = query.eq("category_id", cat.id);
  }

  switch (sort) {
    case "price_asc":
      query = query.order("base_price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("base_price", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data: products, count: totalCount } = await query.range(from, to);

  const productCount = products?.length || 0;
  const total = totalCount || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const filterParams: Record<string, string> = {};
  if (sort && sort !== "newest") filterParams.sort = sort;
  if (category) filterParams.category = category;

  const buildSortHref = (newSort: string) => {
    const params = new URLSearchParams();
    if (newSort !== "newest") params.set("sort", newSort);
    if (category) params.set("category", category);
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  return (
    <div
      className="min-h-screen relative"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "All Products", url: "/products" },
        ]}
      />

      <div
        className="relative mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16"
        style={{ maxWidth: 1440 }}
      >
        {/* HEADER */}
        <FadeIn y={20}>
          <div
            className="mb-10 md:mb-14 pb-8"
            style={{ borderBottom: "1px solid var(--line)" }}
          >
            <span
              className="text-xs font-semibold uppercase tracking-widest block mb-2"
              style={{ color: "var(--ink2)" }}
            >
              Catalogue
            </span>

            <h1
              className="uppercase mb-3"
              style={{
                fontWeight: 800,
                fontStretch: "125%",
                fontSize: "clamp(34px, 4.5vw, 64px)",
                lineHeight: 1,
                letterSpacing: "-0.035em",
              }}
            >
              All Products
            </h1>

            <p
              className="max-w-2xl text-base"
              style={{ color: "var(--ink2)" }}
            >
              {total} {total === 1 ? "piece" : "pieces"} built with waxed canvas and solid brass hardware.
            </p>
          </div>
        </FadeIn>

        {/* SORT FILTER */}
        <FadeIn y={20} delay={0.1}>
          <div className="flex flex-wrap items-center gap-3 mb-10">
            <span
              className="text-xs uppercase font-bold tracking-wider"
              style={{ color: "var(--ink2)" }}
            >
              Sort By:
            </span>

            <div className="flex gap-2 flex-wrap">
              {SORT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isActive = sort === opt.value;
                return (
                  <Link
                    key={opt.value}
                    href={buildSortHref(opt.value)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all duration-200"
                    style={{
                      background: isActive ? "var(--ink)" : "var(--card)",
                      color: isActive ? "var(--bg)" : "var(--ink)",
                      border: "1px solid var(--line)",
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {opt.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </FadeIn>

        {category && (
          <div className="mb-6">
            <Link
              href={sort !== "newest" ? `/products?sort=${sort}` : "/products"}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition"
              style={{
                background: "var(--card)",
                border: "1px solid var(--line)",
                color: "var(--ink)",
              }}
            >
              Filtered:{" "}
              <span className="font-bold">{category}</span>
              <span style={{ color: "var(--ink2)" }}>✕</span>
            </Link>
          </div>
        )}

        {/* PRODUCT GRID */}
        {productCount > 0 ? (
          <>
            <ProductGrid products={products || []} />

            <div className="mt-12">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                basePath="/products"
                searchParams={filterParams}
              />
            </div>

            <p
              className="text-center text-xs mt-6"
              style={{ color: "var(--ink2)" }}
            >
              Page {currentPage} of {totalPages} · showing {from + 1}–
              {Math.min(to + 1, total)} of {total} items
            </p>
          </>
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
                {currentPage > 1
                  ? "No more products on this page"
                  : "No products yet"}
              </p>
              <p className="text-xs" style={{ color: "var(--ink2)" }}>
                {currentPage > 1 ? (
                  <Link href="/products" className="hover:underline">
                    ← Back to first page
                  </Link>
                ) : (
                  "New workshop batches are added regularly."
                )}
              </p>
            </div>
          </FadeIn>
        )}
      </div>
    </div>
  );
}
