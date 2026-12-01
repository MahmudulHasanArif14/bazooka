"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Pencil,
  Trash2,
  Copy,
  Check,
  Ticket,
  Loader2,
} from "lucide-react";
import { deleteCoupon, toggleCouponActive } from "@/actions/coupons";
import { toast } from "sonner";

type Coupon = {
  id: string;
  code: string;
  description: string | null;
  type: "percentage" | "fixed";
  value: number;
  minimum_order_amount: number;
  maximum_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  starts_at: string;
  expires_at: string | null;
  is_active: boolean;
};

function statusOf(coupon: Coupon): { label: string; style: React.CSSProperties } {
  const isExpired = coupon.expires_at && new Date(coupon.expires_at) < new Date();
  const isExhausted = coupon.usage_limit && coupon.used_count >= coupon.usage_limit;
  if (isExpired) return { label: "Expired", style: { background: "rgba(13,43,32,0.06)", color: "#56625B" } };
  if (isExhausted) return { label: "Used up", style: { background: "rgba(192,57,43,0.08)", color: "#C0392B" } };
  if (coupon.is_active) return { label: "Active", style: { background: "rgba(14,90,59,0.10)", color: "#0E5A3B" } };
  return { label: "Disabled", style: { background: "rgba(13,43,32,0.06)", color: "#56625B" } };
}

const BADGE_BASE: React.CSSProperties = {
  display: "inline-flex", alignItems: "center",
  font: "600 10px Archivo,sans-serif",
  textTransform: "uppercase", letterSpacing: "0.08em",
  padding: "3px 9px", borderRadius: 999,
};

export default function CouponTable({ coupons }: { coupons: Coupon[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setDeletingId(id);
    startTransition(async () => {
      const result = await deleteCoupon(id);
      setDeletingId(null);
      if (result.success) {
        toast.success("Coupon deleted");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to delete");
      }
    });
  };

  const handleToggle = (id: string, isActive: boolean) => {
    startTransition(async () => {
      const result = await toggleCouponActive(id, !isActive);
      if (result.success) {
        toast.success(isActive ? "Coupon disabled" : "Coupon enabled");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update");
      }
    });
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  if (coupons.length === 0) {
    return (
      <div style={{ padding: "48px 24px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", textAlign: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <Ticket style={{ width: 24, height: 24, color: "var(--ink2)" }} />
        </div>
        <h3 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: "0 0 8px" }}>No coupons yet</h3>
        <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: "0 0 24px" }}>
          Create your first coupon and start driving sales.
        </p>
        <Link
          href="/admin/coupons/new"
          style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 44, padding: "0 24px", borderRadius: 999, background: "var(--ink)", color: "var(--bg)", font: "600 11px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", textDecoration: "none" }}
        >
          Create Coupon
        </Link>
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
                {["Code", "Discount", "Uses", "Expires", "Status", "Actions"].map((h, i) => (
                  <th key={h} style={{ padding: "12px 16px", font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--ink2)", textAlign: i === 5 ? "right" : "left" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon, idx) => {
                const status = statusOf(coupon);
                return (
                  <tr key={coupon.id} style={{ borderBottom: idx < coupons.length - 1 ? "1px solid var(--line)" : "none" }}>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ font: "700 13px 'Courier New',monospace", color: "var(--ink)" }}>{coupon.code}</span>
                        <button
                          onClick={() => handleCopy(coupon.code)}
                          style={{ padding: 4, borderRadius: 6, background: "transparent", border: "none", color: "var(--ink2)", cursor: "pointer" }}
                          title="Copy code"
                        >
                          {copiedCode === coupon.code
                            ? <Check style={{ width: 12, height: 12, color: "#0E5A3B" }} />
                            : <Copy style={{ width: 12, height: 12 }} />}
                        </button>
                      </div>
                      {coupon.description && (
                        <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "3px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 240 }}>
                          {coupon.description}
                        </p>
                      )}
                    </td>
                    <td style={{ padding: "14px 16px", font: "400 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                      {coupon.type === "percentage" ? `${coupon.value}% off` : `Tk${coupon.value} off`}
                      {coupon.minimum_order_amount > 0 && (
                        <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "2px 0 0" }}>
                          Min: Tk{coupon.minimum_order_amount}
                        </p>
                      )}
                    </td>
                    <td style={{ padding: "14px 16px", font: "400 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                      {coupon.used_count}
                      {coupon.usage_limit && (
                        <span style={{ color: "var(--ink2)" }}> / {coupon.usage_limit}</span>
                      )}
                    </td>
                    <td style={{ padding: "14px 16px", font: "400 11px Archivo,sans-serif", color: "var(--ink2)", fontVariantNumeric: "tabular-nums" }}>
                      {coupon.expires_at
                        ? new Date(coupon.expires_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
                        : "Never"}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ ...BADGE_BASE, ...status.style }}>{status.label}</span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
                        <button
                          onClick={() => handleToggle(coupon.id, coupon.is_active)}
                          disabled={isPending}
                          style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "6px 12px", borderRadius: 8, border: "1px solid var(--line)", background: "var(--bg2)", color: "var(--ink2)", cursor: "pointer", opacity: isPending ? 0.5 : 1 }}
                        >
                          {coupon.is_active ? "Disable" : "Enable"}
                        </button>
                        <Link
                          href={`/admin/coupons/${coupon.id}`}
                          style={{ padding: 8, borderRadius: 8, color: "var(--ink2)", display: "inline-flex" }}
                          title="Edit"
                        >
                          <Pencil style={{ width: 15, height: 15 }} />
                        </Link>
                        <button
                          onClick={() => handleDelete(coupon.id)}
                          disabled={isPending || deletingId === coupon.id}
                          style={{ padding: 8, borderRadius: 8, background: "transparent", border: "none", color: "var(--ink2)", cursor: "pointer", display: "inline-flex", opacity: (isPending || deletingId === coupon.id) ? 0.5 : 1 }}
                          title="Delete"
                        >
                          {deletingId === coupon.id
                            ? <Loader2 style={{ width: 15, height: 15 }} className="animate-spin" />
                            : <Trash2 style={{ width: 15, height: 15 }} />}
                        </button>
                      </div>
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
        {coupons.map((coupon) => {
          const status = statusOf(coupon);
          return (
            <div key={coupon.id} style={{ padding: 16, borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ font: "700 13px 'Courier New',monospace", color: "var(--ink)" }}>{coupon.code}</span>
                    <button
                      onClick={() => handleCopy(coupon.code)}
                      style={{ padding: 4, borderRadius: 6, background: "transparent", border: "none", color: "var(--ink2)", cursor: "pointer" }}
                    >
                      {copiedCode === coupon.code
                        ? <Check style={{ width: 12, height: 12, color: "#0E5A3B" }} />
                        : <Copy style={{ width: 12, height: 12 }} />}
                    </button>
                  </div>
                  {coupon.description && (
                    <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "3px 0 0" }}>
                      {coupon.description}
                    </p>
                  )}
                </div>
                <span style={{ ...BADGE_BASE, ...status.style, flexShrink: 0 }}>{status.label}</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, padding: "12px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", marginBottom: 12 }}>
                <div>
                  <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink2)", marginBottom: 4 }}>Discount</p>
                  <p style={{ font: "600 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums", margin: 0 }}>
                    {coupon.type === "percentage" ? `${coupon.value}%` : `Tk${coupon.value}`}
                  </p>
                </div>
                <div>
                  <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink2)", marginBottom: 4 }}>Uses</p>
                  <p style={{ font: "600 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums", margin: 0 }}>
                    {coupon.used_count}
                    {coupon.usage_limit && <span style={{ color: "var(--ink2)" }}> / {coupon.usage_limit}</span>}
                  </p>
                </div>
                <div>
                  <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink2)", marginBottom: 4 }}>Expires</p>
                  <p style={{ font: "600 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {coupon.expires_at ? new Date(coupon.expires_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "Never"}
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  onClick={() => handleToggle(coupon.id, coupon.is_active)}
                  disabled={isPending}
                  style={{ flex: 1, font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "9px 0", borderRadius: 10, border: "1px solid var(--line)", background: "var(--bg2)", color: "var(--ink2)", cursor: "pointer", opacity: isPending ? 0.5 : 1 }}
                >
                  {coupon.is_active ? "Disable" : "Enable"}
                </button>
                <Link
                  href={`/admin/coupons/${coupon.id}`}
                  style={{ padding: 8, borderRadius: 8, color: "var(--ink2)", display: "inline-flex" }}
                >
                  <Pencil style={{ width: 15, height: 15 }} />
                </Link>
                <button
                  onClick={() => handleDelete(coupon.id)}
                  disabled={isPending || deletingId === coupon.id}
                  style={{ padding: 8, borderRadius: 8, background: "transparent", border: "none", color: "var(--ink2)", cursor: "pointer", display: "inline-flex", opacity: (isPending || deletingId === coupon.id) ? 0.5 : 1 }}
                >
                  {deletingId === coupon.id
                    ? <Loader2 style={{ width: 15, height: 15 }} className="animate-spin" />
                    : <Trash2 style={{ width: 15, height: 15 }} />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
