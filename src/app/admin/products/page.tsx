import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Edit,
  Eye,
  Package,
  Star,
  ExternalLink,
} from "lucide-react";
import FadeIn from "@/components/animation/fade-in";

export default async function AdminProductsPage() {
  const supabase = await createClient();

  const { data: products } = await supabase
    .from("products")
    .select(
      `
      id, name, slug, base_price, is_active, featured, created_at,
      categories(name),
      product_images(image_url, is_primary),
      product_variants(stock_quantity)
    `,
    )
    .order("created_at", { ascending: false });

  const totalProducts = products?.length || 0;
  const activeProducts = products?.filter((p: any) => p.is_active).length || 0;
  const featuredProducts = products?.filter((p: any) => p.featured).length || 0;

  const getStockQty = (product: any): number =>
    product.product_variants?.reduce(
      (sum: number, v: any) => sum + (v.stock_quantity || 0),
      0,
    ) || 0;

  const getStockLabel = (qty: number): { label: string; color: string } => {
    if (qty === 0) return { label: "Out", color: "#C0392B" };
    if (qty < 10) return { label: "Low", color: "#B8911A" };
    return { label: "In Stock", color: "#0E5A3B" };
  };

  return (
    <div style={{ padding: "clamp(16px,3vw,32px)", display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <FadeIn y={16}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
          <div>
            <p style={{ font: "500 12px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
              Catalog
            </p>
            <h1 style={{ font: "800 clamp(20px,2.5vw,28px)/1.1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.02em", color: "var(--ink)", margin: 0 }}>
              Products
            </h1>
            <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", marginTop: 4 }}>
              Manage your product catalog
            </p>
          </div>

          <Link
            href="/admin/products/new"
            style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              height: 44, padding: "0 20px", borderRadius: 999,
              background: "var(--ink)", color: "var(--bg)",
              font: "600 11px Archivo,sans-serif",
              textTransform: "uppercase", letterSpacing: "0.1em",
              textDecoration: "none", flexShrink: 0,
            }}
          >
            <Plus style={{ width: 15, height: 15 }} />
            Add Product
          </Link>
        </div>
      </FadeIn>

      {/* Stats */}
      <FadeIn y={16} delay={0.05}>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Total", value: totalProducts, iconBg: "rgba(13,43,32,0.08)", iconColor: "#56625B", icon: Package },
            { label: "Active", value: activeProducts, iconBg: "rgba(14,90,59,0.10)", iconColor: "#0E5A3B", icon: Eye },
            { label: "Featured", value: featuredProducts, iconBg: "rgba(242,194,50,0.14)", iconColor: "#B8911A", icon: Star },
          ].map(({ label, value, iconBg, iconColor, icon: Icon }) => (
            <div
              key={label}
              style={{ padding: "16px 18px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}
            >
              <div style={{ width: 32, height: 32, borderRadius: 9, background: iconBg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
                <Icon style={{ width: 15, height: 15, color: iconColor }} />
              </div>
              <p style={{ font: "800 22px/1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.03em", color: "var(--ink)", fontVariantNumeric: "tabular-nums", margin: "0 0 4px" }}>
                {value}
              </p>
              <p style={{ font: "500 11px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.08em", margin: 0 }}>
                {label}
              </p>
            </div>
          ))}
        </div>
      </FadeIn>

      {/* Products table / empty state */}
      {totalProducts > 0 ? (
        <>
          {/* Desktop table */}
          <FadeIn y={16} delay={0.1}>
            <div
              className="hidden md:block"
              style={{ borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", overflow: "hidden" }}
            >
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--line)" }}>
                      {["Product", "Category", "Price", "Stock", "Status", ""].map((h, i) => (
                        <th
                          key={i}
                          style={{
                            padding: "12px 16px",
                            font: "600 10px Archivo,sans-serif",
                            textTransform: "uppercase",
                            letterSpacing: "0.1em",
                            color: "var(--ink2)",
                            textAlign: i === 5 ? "right" : "left",
                            background: "var(--bg2)",
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {products?.map((product: any, idx: number) => {
                      const primaryImage =
                        product.product_images?.find((i: any) => i.is_primary)?.image_url ||
                        product.product_images?.[0]?.image_url;
                      const qty = getStockQty(product);
                      const stock = getStockLabel(qty);

                      return (
                        <tr
                          key={product.id}
                          style={{ borderBottom: idx < (products?.length ?? 0) - 1 ? "1px solid var(--line)" : "none" }}
                        >
                          {/* Product */}
                          <td style={{ padding: "12px 16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                              <div style={{
                                width: 44, height: 44, borderRadius: 10, overflow: "hidden",
                                background: "var(--bg2)", border: "1px solid var(--line)",
                                flexShrink: 0, position: "relative",
                              }}>
                                {primaryImage ? (
                                  <Image src={primaryImage} alt={product.name} fill sizes="44px" className="object-cover" />
                                ) : (
                                  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                    <Package style={{ width: 18, height: 18, color: "var(--ink2)" }} />
                                  </div>
                                )}
                              </div>
                              <div style={{ minWidth: 0 }}>
                                <Link
                                  href={`/admin/products/${product.id}`}
                                  style={{
                                    font: "500 13px Archivo,sans-serif",
                                    color: "var(--ink)",
                                    textDecoration: "none",
                                    display: "block",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    maxWidth: 200,
                                  }}
                                >
                                  {product.name}
                                </Link>
                                <p style={{ font: "400 11px/1 Archivo,sans-serif", color: "var(--ink2)", margin: "3px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 200, fontVariantLigatures: "none" }}>
                                  {product.slug}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Category */}
                          <td style={{ padding: "12px 16px", font: "400 13px Archivo,sans-serif", color: "var(--ink2)" }}>
                            {product.categories?.name || "—"}
                          </td>

                          {/* Price */}
                          <td style={{ padding: "12px 16px", font: "600 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                            Tk{product.base_price}
                          </td>

                          {/* Stock */}
                          <td style={{ padding: "12px 16px" }}>
                            <span style={{ font: "700 13px Archivo,sans-serif", color: stock.color, fontVariantNumeric: "tabular-nums" }}>
                              {qty}
                            </span>
                            <span style={{ font: "400 11px Archivo,sans-serif", color: stock.color, marginLeft: 5 }}>
                              {stock.label}
                            </span>
                          </td>

                          {/* Status */}
                          <td style={{ padding: "12px 16px" }}>
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              <span style={{
                                font: "600 10px Archivo,sans-serif",
                                textTransform: "uppercase",
                                letterSpacing: "0.08em",
                                padding: "3px 9px",
                                borderRadius: 999,
                                background: product.is_active ? "rgba(14,90,59,0.10)" : "rgba(13,43,32,0.06)",
                                color: product.is_active ? "#0E5A3B" : "#56625B",
                              }}>
                                {product.is_active ? "Active" : "Draft"}
                              </span>
                              {product.featured && (
                                <span style={{
                                  font: "600 10px Archivo,sans-serif",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.08em",
                                  padding: "3px 9px",
                                  borderRadius: 999,
                                  background: "rgba(242,194,50,0.14)",
                                  color: "#B8911A",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                }}>
                                  <Star style={{ width: 9, height: 9 }} />
                                  Featured
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Actions */}
                          <td style={{ padding: "12px 16px" }}>
                            <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                              <Link
                                href={`/admin/products/${product.id}`}
                                title="Edit"
                                style={{ width: 32, height: 32, borderRadius: 9, border: "1px solid var(--line)", background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink2)", textDecoration: "none" }}
                              >
                                <Edit style={{ width: 14, height: 14 }} />
                              </Link>
                              <Link
                                href={`/products/${product.slug}`}
                                target="_blank"
                                title="View on store"
                                style={{ width: 32, height: 32, borderRadius: 9, border: "1px solid var(--line)", background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink2)", textDecoration: "none" }}
                              >
                                <Eye style={{ width: 14, height: 14 }} />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </FadeIn>

          {/* Mobile cards */}
          <div className="md:hidden" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {products?.map((product: any) => {
              const primaryImage =
                product.product_images?.find((i: any) => i.is_primary)?.image_url ||
                product.product_images?.[0]?.image_url;
              const qty = getStockQty(product);
              const stock = getStockLabel(qty);

              return (
                <div
                  key={product.id}
                  style={{ padding: 16, borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}
                >
                  <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
                    <div style={{ width: 52, height: 52, borderRadius: 12, overflow: "hidden", background: "var(--bg2)", border: "1px solid var(--line)", flexShrink: 0, position: "relative" }}>
                      {primaryImage ? (
                        <Image src={primaryImage} alt={product.name} fill sizes="52px" className="object-cover" />
                      ) : (
                        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Package style={{ width: 20, height: 20, color: "var(--ink2)" }} />
                        </div>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Link
                        href={`/admin/products/${product.id}`}
                        style={{ font: "500 14px Archivo,sans-serif", color: "var(--ink)", textDecoration: "none", display: "block" }}
                      >
                        {product.name}
                      </Link>
                      <p style={{ font: "400 12px Archivo,sans-serif", color: "var(--ink2)", margin: "3px 0 0" }}>
                        {product.categories?.name || "—"}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, padding: "10px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
                    <div>
                      <p style={{ font: "500 10px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>Price</p>
                      <p style={{ font: "700 14px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums", margin: 0 }}>Tk{product.base_price}</p>
                    </div>
                    <div>
                      <p style={{ font: "500 10px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>Stock</p>
                      <p style={{ font: "700 14px Archivo,sans-serif", color: stock.color, fontVariantNumeric: "tabular-nums", margin: 0 }}>{qty} <span style={{ font: "400 11px Archivo,sans-serif" }}>{stock.label}</span></p>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", padding: "10px 0" }}>
                    <span style={{
                      font: "600 10px Archivo,sans-serif",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      padding: "3px 9px",
                      borderRadius: 999,
                      background: product.is_active ? "rgba(14,90,59,0.10)" : "rgba(13,43,32,0.06)",
                      color: product.is_active ? "#0E5A3B" : "#56625B",
                    }}>
                      {product.is_active ? "Active" : "Draft"}
                    </span>
                    {product.featured && (
                      <span style={{
                        font: "600 10px Archivo,sans-serif",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        padding: "3px 9px",
                        borderRadius: 999,
                        background: "rgba(242,194,50,0.14)",
                        color: "#B8911A",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}>
                        <Star style={{ width: 9, height: 9 }} />
                        Featured
                      </span>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: 8, paddingTop: 10, borderTop: "1px solid var(--line)" }}>
                    <Link
                      href={`/admin/products/${product.id}`}
                      style={{
                        flex: 1,
                        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
                        height: 36, borderRadius: 999,
                        background: "var(--ink)", color: "var(--bg)",
                        font: "600 10px Archivo,sans-serif",
                        textTransform: "uppercase", letterSpacing: "0.1em",
                        textDecoration: "none",
                      }}
                    >
                      <Edit style={{ width: 12, height: 12 }} />
                      Edit
                    </Link>
                    <Link
                      href={`/products/${product.slug}`}
                      target="_blank"
                      style={{
                        flex: 1,
                        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
                        height: 36, borderRadius: 999,
                        border: "1px solid var(--line)", background: "var(--card)", color: "var(--ink2)",
                        font: "600 10px Archivo,sans-serif",
                        textTransform: "uppercase", letterSpacing: "0.1em",
                        textDecoration: "none",
                      }}
                    >
                      <ExternalLink style={{ width: 12, height: 12 }} />
                      View
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <FadeIn y={16} delay={0.1}>
          <div style={{ padding: "60px 24px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", textAlign: "center" }}>
            <div style={{ width: 60, height: 60, borderRadius: 18, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Package style={{ width: 24, height: 24, color: "var(--ink2)" }} />
            </div>
            <h2 style={{ font: "800 22px/1.1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.02em", color: "var(--ink)", margin: "0 0 10px" }}>
              No products yet
            </h2>
            <p style={{ font: "400 13px/1.6 Archivo,sans-serif", color: "var(--ink2)", maxWidth: 320, margin: "0 auto 24px" }}>
              Start building your catalog by adding your first product.
            </p>
            <Link
              href="/admin/products/new"
              style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                height: 44, padding: "0 24px", borderRadius: 999,
                background: "var(--ink)", color: "var(--bg)",
                font: "600 11px Archivo,sans-serif",
                textTransform: "uppercase", letterSpacing: "0.1em",
                textDecoration: "none",
              }}
            >
              <Plus style={{ width: 15, height: 15 }} />
              Add Your First Product
            </Link>
          </div>
        </FadeIn>
      )}
    </div>
  );
}
