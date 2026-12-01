"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Package,
  AlertTriangle,
  XCircle,
  Pencil,
  ExternalLink,
  Boxes,
} from "lucide-react";
import AdjustStockModal from "./adjust-stock-modal";

type Variant = {
  id: string;
  sku: string | null;
  color_name: string | null;
  color_hex: string | null;
  size_name: string | null;
  price: number | null;
  stock_quantity: number;
  low_stock_threshold: number | null;
  products: {
    id: string;
    name: string;
    slug: string;
    base_price: number;
    categories: { name: string } | null;
  };
};

function statusFor(v: Variant): {
  label: string;
  icon: React.ElementType;
  style: React.CSSProperties;
  stockStyle: React.CSSProperties;
} {
  const threshold = v.low_stock_threshold || 5;
  const isOut = v.stock_quantity === 0;
  const isLow = !isOut && v.stock_quantity <= threshold;

  if (isOut) return {
    label: "Out of stock", icon: XCircle,
    style: { background: "rgba(192,57,43,0.08)", color: "#C0392B" },
    stockStyle: { color: "#C0392B" },
  };
  if (isLow) return {
    label: "Low stock", icon: AlertTriangle,
    style: { background: "rgba(242,194,50,0.14)", color: "#B8911A" },
    stockStyle: { color: "#B8911A" },
  };
  return {
    label: "In stock", icon: Package,
    style: { background: "rgba(14,90,59,0.10)", color: "#0E5A3B" },
    stockStyle: { color: "#0E5A3B" },
  };
}

const BADGE_BASE: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 4,
  font: "600 10px Archivo,sans-serif",
  textTransform: "uppercase", letterSpacing: "0.08em",
  padding: "3px 10px", borderRadius: 999,
};

export default function InventoryTable({ variants }: { variants: Variant[] }) {
  const [editing, setEditing] = useState<Variant | null>(null);

  if (variants.length === 0) {
    return (
      <div style={{ padding: "48px 24px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", textAlign: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <Boxes style={{ width: 24, height: 24, color: "var(--ink2)" }} />
        </div>
        <h3 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: "0 0 8px" }}>No variants match your filter</h3>
        <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>Try adjusting your search or filter</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block" style={{ borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--bg2)", borderBottom: "1px solid var(--line)" }}>
                {["Product", "Variant", "SKU", "Stock", "Status", "Actions"].map((h, i) => (
                  <th key={h} style={{ padding: "12px 16px", font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--ink2)", textAlign: i === 5 ? "right" : "left" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {variants.map((v, idx) => {
                const status = statusFor(v);
                const StatusIcon = status.icon;
                const threshold = v.low_stock_threshold || 5;
                return (
                  <tr key={v.id} style={{ borderBottom: idx < variants.length - 1 ? "1px solid var(--line)" : "none" }}>
                    <td style={{ padding: "14px 16px" }}>
                      <Link href={`/products/${v.products.slug}`} target="_blank" style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", textDecoration: "none" }}>
                        {v.products.name}
                      </Link>
                      <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "2px 0 0" }}>
                        {v.products.categories?.name || "—"}
                      </p>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, font: "400 13px Archivo,sans-serif", color: "var(--ink)" }}>
                        {v.color_hex && (
                          <span style={{ width: 14, height: 14, borderRadius: "50%", border: "1px solid var(--line)", background: v.color_hex, flexShrink: 0 }} />
                        )}
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {v.color_name || ""}
                          {v.color_name && v.size_name && " / "}
                          {v.size_name || ""}
                          {!v.color_name && !v.size_name && "—"}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: "14px 16px", font: "400 11px 'Courier New',monospace", color: "var(--ink2)" }}>
                      {v.sku || "—"}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ font: "700 13px Archivo,sans-serif", fontVariantNumeric: "tabular-nums", ...status.stockStyle }}>
                        {v.stock_quantity}
                      </span>
                      <span style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginLeft: 6 }}>min {threshold}</span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ ...BADGE_BASE, ...status.style }}>
                        <StatusIcon style={{ width: 11, height: 11 }} />
                        {status.label}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px", textAlign: "right" }}>
                      <button
                        onClick={() => setEditing(v)}
                        style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "500 11px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "7px 14px", borderRadius: 10, background: "var(--bg2)", border: "1px solid var(--line)", color: "var(--ink2)", cursor: "pointer" }}
                      >
                        <Pencil style={{ width: 12, height: 12 }} />
                        Adjust
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {variants.map((v) => {
          const status = statusFor(v);
          const StatusIcon = status.icon;
          const threshold = v.low_stock_threshold || 5;
          return (
            <div key={v.id} style={{ padding: 16, borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <Link href={`/products/${v.products.slug}`} target="_blank" style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", textDecoration: "none", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {v.products.name}
                  </Link>
                  <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "2px 0 0" }}>
                    {v.products.categories?.name || "—"}
                  </p>
                </div>
                <span style={{ ...BADGE_BASE, ...status.style, flexShrink: 0 }}>
                  <StatusIcon style={{ width: 10, height: 10 }} />
                  {status.label.replace(" stock", "")}
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, padding: "12px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", marginBottom: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink2)", marginBottom: 4 }}>Variant</p>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {v.color_hex && <span style={{ width: 12, height: 12, borderRadius: "50%", border: "1px solid var(--line)", background: v.color_hex, flexShrink: 0 }} />}
                    <span style={{ font: "400 12px Archivo,sans-serif", color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {v.color_name || ""}{v.color_name && v.size_name && "/"}{v.size_name || ""}{!v.color_name && !v.size_name && "—"}
                    </span>
                  </div>
                </div>
                <div>
                  <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink2)", marginBottom: 4 }}>Stock</p>
                  <p style={{ font: "700 13px Archivo,sans-serif", fontVariantNumeric: "tabular-nums", ...status.stockStyle, margin: 0 }}>
                    {v.stock_quantity}
                    <span style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)" }}> / {threshold}</span>
                  </p>
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink2)", marginBottom: 4 }}>SKU</p>
                  <p style={{ font: "400 11px 'Courier New',monospace", color: "var(--ink2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", margin: 0 }}>
                    {v.sku || "—"}
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <Link
                  href={`/products/${v.products.slug}`}
                  target="_blank"
                  style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "9px 0", borderRadius: 10, background: "var(--bg2)", border: "1px solid var(--line)", color: "var(--ink2)", textDecoration: "none" }}
                >
                  <ExternalLink style={{ width: 12, height: 12 }} />
                  View
                </Link>
                <button
                  onClick={() => setEditing(v)}
                  style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "9px 0", borderRadius: 10, background: "var(--ink)", color: "var(--bg)", border: "none", cursor: "pointer" }}
                >
                  <Pencil style={{ width: 12, height: 12 }} />
                  Adjust
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <AdjustStockModal variant={editing} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
