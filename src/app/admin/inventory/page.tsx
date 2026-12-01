import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Boxes, DollarSign, AlertTriangle, XCircle, Search } from "lucide-react";
import InventoryTable from "./inventory-table";
import FadeIn from "@/components/animation/fade-in";

export default async function AdminInventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string }>;
}) {
  const supabase = await createClient();
  const { filter, q } = await searchParams;

  const { data: variants, error: variantError } = await supabase
    .from("product_variants")
    .select(
      "id, sku, color_name, color_hex, size_name, price, stock_quantity, low_stock_threshold, is_active, product_id",
    )
    .eq("is_active", true)
    .order("stock_quantity", { ascending: true });

  if (variantError) {
    return (
      <div style={{ padding: "clamp(16px,3vw,32px)" }}>
        <h1 style={{ font: "800 24px Archivo,sans-serif", color: "var(--ink)", marginBottom: 16 }}>Inventory</h1>
        <div style={{ padding: 16, borderRadius: 12, background: "rgba(192,57,43,0.08)", border: "1px solid rgba(192,57,43,0.20)", color: "#C0392B", font: "400 13px Archivo,sans-serif" }}>
          Failed to load variants: {variantError.message}
        </div>
      </div>
    );
  }

  const productIds = Array.from(new Set((variants || []).map((v) => v.product_id)));
  let products: any[] = [];
  if (productIds.length > 0) {
    const { data: prodData } = await supabase
      .from("products")
      .select("id, name, slug, base_price, is_active, category_id")
      .in("id", productIds);
    products = prodData || [];
  }

  const categoryIds = Array.from(new Set(products.map((p) => p.category_id).filter(Boolean)));
  let categories: any[] = [];
  if (categoryIds.length > 0) {
    const { data: catData } = await supabase
      .from("categories")
      .select("id, name")
      .in("id", categoryIds);
    categories = catData || [];
  }

  const productMap = new Map(products.map((p) => [p.id, p]));
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const enriched = (variants || [])
    .map((v) => {
      const product = productMap.get(v.product_id);
      if (!product || !product.is_active) return null;
      return {
        id: v.id, sku: v.sku, color_name: v.color_name, color_hex: v.color_hex,
        size_name: v.size_name, price: v.price, stock_quantity: v.stock_quantity,
        low_stock_threshold: v.low_stock_threshold,
        products: {
          id: product.id, name: product.name, slug: product.slug,
          base_price: product.base_price,
          categories: product.category_id ? { name: categoryMap.get(product.category_id)?.name || "—" } : null,
        },
      };
    })
    .filter(Boolean) as any[];

  let filtered = enriched;
  if (filter === "low") {
    filtered = filtered.filter((v) => v.stock_quantity > 0 && v.stock_quantity <= (v.low_stock_threshold || 5));
  } else if (filter === "out") {
    filtered = filtered.filter((v) => v.stock_quantity === 0);
  }

  if (q) {
    const query = q.toLowerCase();
    filtered = filtered.filter(
      (v) =>
        v.products?.name?.toLowerCase().includes(query) ||
        v.sku?.toLowerCase().includes(query) ||
        v.color_name?.toLowerCase().includes(query) ||
        v.size_name?.toLowerCase().includes(query),
    );
  }

  const totalStock = enriched.reduce((s, v) => s + v.stock_quantity, 0);
  const lowStockCount = enriched.filter((v) => v.stock_quantity > 0 && v.stock_quantity <= (v.low_stock_threshold || 5)).length;
  const outOfStockCount = enriched.filter((v) => v.stock_quantity === 0).length;
  const totalValue = enriched.reduce((s, v) => s + v.stock_quantity * (v.price || v.products?.base_price || 0), 0);

  const statCards = [
    { label: "Total Units", value: totalStock.toLocaleString(), icon: Boxes, iconBg: "rgba(14,90,59,0.10)", iconColor: "#0E5A3B" },
    { label: "Stock Value", value: `Tk${totalValue.toLocaleString()}`, icon: DollarSign, iconBg: "rgba(139,74,50,0.10)", iconColor: "#8B4A32" },
  ];

  return (
    <div style={{ padding: "clamp(16px,3vw,32px)", display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <FadeIn y={16}>
        <div>
          <p style={{ font: "500 12px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
            Stock
          </p>
          <h1 style={{ font: "800 clamp(20px,2.5vw,28px)/1.1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.02em", color: "var(--ink)", margin: 0 }}>
            Inventory
          </h1>
          <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", marginTop: 4 }}>
            Manage stock levels across all product variants
          </p>
        </div>
      </FadeIn>

      {/* Stats */}
      <FadeIn y={16} delay={0.05}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {statCards.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} style={{ padding: "18px 20px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: s.iconBg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                  <Icon style={{ width: 16, height: 16, color: s.iconColor }} />
                </div>
                <p style={{ font: "800 22px/1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.03em", color: "var(--ink)", fontVariantNumeric: "tabular-nums", marginBottom: 4 }}>
                  {s.value}
                </p>
                <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--ink2)" }}>
                  {s.label}
                </p>
              </div>
            );
          })}

          {/* Low Stock */}
          <Link
            href="/admin/inventory?filter=low"
            style={{
              display: "block", padding: "18px 20px", borderRadius: 18,
              background: filter === "low" ? "rgba(242,194,50,0.08)" : "var(--bg)",
              border: `1px solid ${filter === "low" ? "rgba(242,194,50,0.30)" : "var(--line)"}`,
              textDecoration: "none",
            }}
          >
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(242,194,50,0.14)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
              <AlertTriangle style={{ width: 16, height: 16, color: "#B8911A" }} />
            </div>
            <p style={{ font: "800 22px/1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.03em", color: "#B8911A", fontVariantNumeric: "tabular-nums", marginBottom: 4 }}>
              {lowStockCount}
            </p>
            <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--ink2)" }}>
              Low Stock
            </p>
          </Link>

          {/* Out of Stock */}
          <Link
            href="/admin/inventory?filter=out"
            style={{
              display: "block", padding: "18px 20px", borderRadius: 18,
              background: filter === "out" ? "rgba(192,57,43,0.06)" : "var(--bg)",
              border: `1px solid ${filter === "out" ? "rgba(192,57,43,0.25)" : "var(--line)"}`,
              textDecoration: "none",
            }}
          >
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(192,57,43,0.08)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
              <XCircle style={{ width: 16, height: 16, color: "#C0392B" }} />
            </div>
            <p style={{ font: "800 22px/1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.03em", color: "#C0392B", fontVariantNumeric: "tabular-nums", marginBottom: 4 }}>
              {outOfStockCount}
            </p>
            <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--ink2)" }}>
              Out of Stock
            </p>
          </Link>
        </div>
      </FadeIn>

      {/* Filters + Search */}
      <FadeIn y={16} delay={0.1}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }} className="lg:flex-row lg:items-center">
          {/* Filter pills */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {[
              { href: "/admin/inventory", label: `All (${enriched.length})`, active: !filter },
              { href: "/admin/inventory?filter=low", label: `Low (${lowStockCount})`, active: filter === "low" },
              { href: "/admin/inventory?filter=out", label: `Out (${outOfStockCount})`, active: filter === "out" },
            ].map((pill) => (
              <Link
                key={pill.href}
                href={pill.href}
                style={{
                  padding: "7px 14px", borderRadius: 10,
                  font: "500 11px Archivo,sans-serif",
                  textTransform: "uppercase", letterSpacing: "0.08em",
                  textDecoration: "none",
                  background: pill.active ? "var(--ink)" : "var(--bg)",
                  color: pill.active ? "var(--bg)" : "var(--ink2)",
                  border: `1px solid ${pill.active ? "transparent" : "var(--line)"}`,
                }}
              >
                {pill.label}
              </Link>
            ))}
          </div>

          {/* Search */}
          <form method="GET" style={{ flex: 1, minWidth: 0 }}>
            <div style={{ position: "relative" }}>
              <Search style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", width: 14, height: 14, color: "var(--ink2)", pointerEvents: "none" }} />
              <input
                name="q"
                defaultValue={q}
                placeholder="Search by product, SKU, or color..."
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: "var(--bg)", border: "1px solid var(--line)",
                  color: "var(--ink)", borderRadius: 12,
                  paddingLeft: 40, paddingRight: 16, paddingTop: 11, paddingBottom: 11,
                  font: "400 13px Archivo,sans-serif",
                  outline: "none",
                }}
              />
            </div>
          </form>
        </div>
      </FadeIn>

      {/* Table */}
      <FadeIn y={16} delay={0.15}>
        <InventoryTable variants={filtered} />
      </FadeIn>
    </div>
  );
}
