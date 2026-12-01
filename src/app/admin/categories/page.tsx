import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";
import { Plus, Edit, FolderTree } from "lucide-react";
import CategoryDeleteButton from "./delete-button";
import FadeIn from "@/components/animation/fade-in";
import StaggerChildren from "@/components/animation/stagger-children";

export default async function AdminCategoriesPage() {
  const supabase = await createClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("*, products(count)")
    .order("sort_order", { ascending: true });

  const totalCategories = categories?.length || 0;
  const activeCategories =
    categories?.filter((c: any) => c.is_active).length || 0;
  const totalProducts =
    categories?.reduce(
      (sum: number, c: any) => sum + (c.products?.[0]?.count || 0),
      0,
    ) || 0;

  const stats = [
    { label: "Total", value: totalCategories },
    { label: "Active", value: activeCategories },
    { label: "Products", value: totalProducts },
  ];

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
              Categories
            </h1>
            <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", marginTop: 4 }}>
              Organize your products into categories
            </p>
          </div>

          <Link
            href="/admin/categories/new"
            style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              height: 44, padding: "0 20px", borderRadius: 999,
              background: "var(--ink)", color: "var(--bg)",
              font: "600 11px Archivo,sans-serif", textTransform: "uppercase",
              letterSpacing: "0.1em", textDecoration: "none",
              transition: "opacity 0.15s",
            }}
          >
            <Plus style={{ width: 14, height: 14 }} />
            Add Category
          </Link>
        </div>
      </FadeIn>

      {/* Stats */}
      <FadeIn y={16} delay={0.05}>
        <div className="grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} style={{ padding: "16px 20px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}>
              <p style={{ font: "500 11px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
                {s.label}
              </p>
              <p style={{ font: "800 24px/1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.03em", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                {s.value}
              </p>
            </div>
          ))}
        </div>
      </FadeIn>

      {/* Table / Cards */}
      {categories?.length ? (
        <>
          {/* Desktop Table */}
          <FadeIn y={16} delay={0.1}>
            <div className="hidden md:block" style={{ borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", overflow: "hidden" }}>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "var(--bg2)", borderBottom: "1px solid var(--line)" }}>
                      {["Category", "Slug", "Products", "Order", "Status", "Actions"].map((h, i) => (
                        <th key={h} style={{
                          padding: "12px 16px",
                          font: "600 10px Archivo,sans-serif",
                          textTransform: "uppercase",
                          letterSpacing: "0.1em",
                          color: "var(--ink2)",
                          textAlign: i === 5 ? "right" : "left",
                        }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat: any, idx: number) => (
                      <tr
                        key={cat.id}
                        style={{ borderBottom: idx < categories.length - 1 ? "1px solid var(--line)" : "none" }}
                      >
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{ position: "relative", width: 44, height: 44, borderRadius: 10, overflow: "hidden", background: "var(--bg2)", border: "1px solid var(--line)", flexShrink: 0 }}>
                              {cat.image_url ? (
                                <Image src={cat.image_url} alt={cat.name} fill sizes="44px" className="object-cover" />
                              ) : (
                                <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                  <FolderTree style={{ width: 18, height: 18, color: "var(--ink2)" }} />
                                </div>
                              )}
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <p style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {cat.name}
                              </p>
                              {cat.description && (
                                <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "2px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 240 }}>
                                  {cat.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "14px 16px", font: "400 11px/1 'Courier New',monospace", color: "var(--ink2)" }}>
                          {cat.slug}
                        </td>
                        <td style={{ padding: "14px 16px", font: "500 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                          {cat.products?.[0]?.count || 0}
                        </td>
                        <td style={{ padding: "14px 16px", font: "400 13px Archivo,sans-serif", color: "var(--ink2)", fontVariantNumeric: "tabular-nums" }}>
                          {cat.sort_order}
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <span style={{
                            display: "inline-flex", alignItems: "center",
                            font: "600 10px Archivo,sans-serif",
                            textTransform: "uppercase", letterSpacing: "0.08em",
                            padding: "3px 9px", borderRadius: 999,
                            background: cat.is_active ? "rgba(14,90,59,0.10)" : "rgba(13,43,32,0.06)",
                            color: cat.is_active ? "#0E5A3B" : "#56625B",
                          }}>
                            {cat.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6 }}>
                            <Link
                              href={`/admin/categories/${cat.id}`}
                              style={{ width: 32, height: 32, borderRadius: 9, border: "1px solid var(--line)", background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink2)", textDecoration: "none" }}
                              title="Edit"
                            >
                              <Edit style={{ width: 14, height: 14 }} />
                            </Link>
                            <CategoryDeleteButton id={cat.id} name={cat.name} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </FadeIn>

          {/* Mobile Cards */}
          <div className="md:hidden">
            <StaggerChildren stagger={0.06} y={16} className="space-y-3" selector=":scope > div">
              {categories.map((cat: any) => (
                <div key={cat.id} style={{ padding: 16, borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                    <div style={{ position: "relative", width: 44, height: 44, borderRadius: 10, overflow: "hidden", background: "var(--bg2)", border: "1px solid var(--line)", flexShrink: 0 }}>
                      {cat.image_url ? (
                        <Image src={cat.image_url} alt={cat.name} fill sizes="44px" className="object-cover" />
                      ) : (
                        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <FolderTree style={{ width: 18, height: 18, color: "var(--ink2)" }} />
                        </div>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {cat.name}
                      </p>
                      <p style={{ font: "400 11px/1 'Courier New',monospace", color: "var(--ink2)", margin: "3px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {cat.slug}
                      </p>
                    </div>
                    <span style={{
                      flexShrink: 0,
                      font: "600 10px Archivo,sans-serif",
                      textTransform: "uppercase", letterSpacing: "0.08em",
                      padding: "3px 9px", borderRadius: 999,
                      background: cat.is_active ? "rgba(14,90,59,0.10)" : "rgba(13,43,32,0.06)",
                      color: cat.is_active ? "#0E5A3B" : "#56625B",
                    }}>
                      {cat.is_active ? "On" : "Off"}
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                    <div style={{ display: "flex", gap: 16, font: "400 12px Archivo,sans-serif", color: "var(--ink2)" }}>
                      <span>
                        <span style={{ color: "var(--ink)", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                          {cat.products?.[0]?.count || 0}
                        </span>{" "}
                        products
                      </span>
                      <span>
                        Order{" "}
                        <span style={{ color: "var(--ink)", fontWeight: 600 }}>{cat.sort_order}</span>
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <Link
                        href={`/admin/categories/${cat.id}`}
                        style={{ width: 32, height: 32, borderRadius: 9, border: "1px solid var(--line)", background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink2)", textDecoration: "none" }}
                      >
                        <Edit style={{ width: 14, height: 14 }} />
                      </Link>
                      <CategoryDeleteButton id={cat.id} name={cat.name} />
                    </div>
                  </div>
                </div>
              ))}
            </StaggerChildren>
          </div>
        </>
      ) : (
        <FadeIn y={16} delay={0.1}>
          <div style={{ padding: "48px 24px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", textAlign: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <FolderTree style={{ width: 24, height: 24, color: "var(--ink2)" }} />
            </div>
            <h2 style={{ font: "700 20px Archivo,sans-serif", color: "var(--ink)", margin: "0 0 8px" }}>
              No categories yet
            </h2>
            <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: "0 0 24px" }}>
              Start by creating your first category to organize your products.
            </p>
            <Link
              href="/admin/categories/new"
              style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                height: 44, padding: "0 24px", borderRadius: 999,
                background: "var(--ink)", color: "var(--bg)",
                font: "600 11px Archivo,sans-serif", textTransform: "uppercase",
                letterSpacing: "0.1em", textDecoration: "none",
              }}
            >
              <Plus style={{ width: 14, height: 14 }} />
              Add Your First Category
            </Link>
          </div>
        </FadeIn>
      )}
    </div>
  );
}
