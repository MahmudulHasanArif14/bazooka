import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Package,
  Boxes,
  CheckCircle2,
  PauseCircle,
} from "lucide-react";
import ProductForm from "@/components/admin/product-form";
import DeleteProductButton from "./delete-product-button";
import FadeIn from "@/components/animation/fade-in";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createClient();
  const { id } = await params;

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .eq("is_active", true)
    .order("sort_order");

  const { data: product, error } = await supabase
    .from("products")
    .select(
      `
      *,
      product_images (id, image_url, alt_text, is_primary, sort_order),
      product_variants (id, sku, color_name, color_hex, size_name, price, stock_quantity, low_stock_threshold)
    `,
    )
    .eq("id", id)
    .single();

  if (error || !product) notFound();

  const totalStock =
    product.product_variants?.reduce(
      (s: number, v: any) => s + (v.stock_quantity || 0),
      0,
    ) || 0;

  const variantCount = product.product_variants?.length || 0;
  const imageCount = product.product_images?.length || 0;

  const cardStyle: React.CSSProperties = {
    background: "var(--bg)",
    border: "1px solid var(--line)",
    borderRadius: 18,
    padding: "24px 28px",
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }} className="relative">
      <div className="p-6 md:p-8 space-y-6 md:space-y-8">
        {/* BACK LINK */}
        <FadeIn y={10}>
          <Link
            href="/admin/products"
            style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 14, color: "var(--ink2)", textDecoration: "none" }}
            className="group"
          >
            <ArrowLeft style={{ width: 16, height: 16 }} className="group-hover:-translate-x-1 transition" />
            Back to products
          </Link>
        </FadeIn>

        {/* HEADER */}
        <FadeIn y={20}>
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 24, flexWrap: "wrap" }}>
              {/* Left: product info */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: 16, minWidth: 0, flex: 1 }}>
                <div style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 14, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Package style={{ width: 20, height: 20, color: "var(--ink2)" }} />
                </div>

                <div style={{ minWidth: 0 }}>
                  <p style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--ink2)", marginBottom: 8 }}>
                    Editing Product
                  </p>

                  <h1 style={{ font: "700 28px Archivo,sans-serif", color: "var(--ink)", margin: 0, letterSpacing: "-0.02em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {product.name}
                  </h1>

                  {/* Meta row */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
                    {product.sku && (
                      <span style={{ fontFamily: "'Courier New',monospace", fontSize: 11, color: "var(--ink2)", background: "var(--bg2)", border: "1px solid var(--line)", padding: "2px 8px", borderRadius: 6 }}>
                        {product.sku}
                      </span>
                    )}

                    <span style={{ display: "flex", alignItems: "center", gap: 6, font: "400 11px Archivo,sans-serif", color: "var(--ink2)" }}>
                      <Boxes style={{ width: 13, height: 13, color: "var(--ink2)" }} />
                      <span style={{ font: "600 11px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                        {totalStock}
                      </span>
                      in stock
                    </span>

                    <span style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)" }}>
                      <span style={{ font: "600 11px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                        {variantCount}
                      </span>
                      {" "}{variantCount === 1 ? "variant" : "variants"}
                    </span>

                    <span style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)" }}>
                      <span style={{ font: "600 11px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                        {imageCount}
                      </span>
                      {" "}{imageCount === 1 ? "image" : "images"}
                    </span>

                    {/* Status badge */}
                    {product.is_active ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "3px 10px", borderRadius: 999, background: "rgba(14,90,59,0.10)", color: "#0E5A3B" }}>
                        <CheckCircle2 style={{ width: 11, height: 11 }} />
                        Active
                      </span>
                    ) : (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "3px 10px", borderRadius: 999, background: "rgba(13,43,32,0.06)", color: "#56625B" }}>
                        <PauseCircle style={{ width: 11, height: 11 }} />
                        Draft
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: actions */}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Link
                  href={`/products/${product.slug}`}
                  target="_blank"
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "400 12px Archivo,sans-serif", border: "1px solid var(--line)", color: "var(--ink2)", padding: "8px 14px", borderRadius: 10, textDecoration: "none" }}
                >
                  <ExternalLink style={{ width: 13, height: 13 }} />
                  View on store
                </Link>

                <DeleteProductButton
                  productId={product.id}
                  productName={product.name}
                />
              </div>
            </div>
          </div>
        </FadeIn>

        {/* FORM */}
        <FadeIn y={20} delay={0.1}>
          <ProductForm categories={categories || []} initialData={product} />
        </FadeIn>
      </div>
    </div>
  );
}
