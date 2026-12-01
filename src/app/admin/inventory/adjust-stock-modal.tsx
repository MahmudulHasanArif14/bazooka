"use client";

import { useState, useTransition, useEffect, useRef } from "react";
import {
  X,
  Plus,
  Minus,
  Package,
  AlertTriangle,
  Loader2,
  History,
  CheckCircle2,
} from "lucide-react";
import { adjustStock, getVariantMovements } from "@/actions/inventory";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";

type Variant = {
  id: string;
  sku: string | null;
  color_name: string | null;
  color_hex: string | null;
  size_name: string | null;
  stock_quantity: number;
  products: { name: string };
};

type Movement = {
  id: string;
  type: string;
  quantity: number;
  stock_before: number;
  stock_after: number;
  reason: string | null;
  created_at: string;
  profiles: { full_name: string | null; email: string | null } | null;
};

const movementTypeBadgeStyle = (type: string): React.CSSProperties => {
  switch (type) {
    case "purchase":
      return { background: "rgba(14,90,59,0.10)", color: "#0E5A3B" };
    case "damage":
      return { background: "rgba(192,57,43,0.08)", color: "#C0392B" };
    case "sale":
      return { background: "rgba(139,74,50,0.10)", color: "#8B4A32" };
    default:
      return { background: "rgba(13,43,32,0.06)", color: "#56625B" };
  }
};

export default function AdjustStockModal({
  variant,
  onClose,
}: {
  variant: Variant;
  onClose: () => void;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"add" | "remove">("add");
  const [quantity, setQuantity] = useState(1);
  const [type, setType] = useState<"purchase" | "adjustment" | "damage">(
    "purchase",
  );
  const [reason, setReason] = useState("");
  const [isPending, startTransition] = useTransition();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [justUpdated, setJustUpdated] = useState(false);

  const backdropRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Load history
  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Entrance animation (kept — well-scoped, purposeful GSAP)
  useEffect(() => {
    if (!modalRef.current || !backdropRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.fromTo(
      backdropRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.25 },
    );
    gsap.fromTo(
      modalRef.current,
      { opacity: 0, scale: 0.95, y: 20 },
      { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(1.4)" },
    );
  }, []);

  // Lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // ESC to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const loadHistory = async () => {
    setLoadingHistory(true);
    const result = await getVariantMovements(variant.id, 20);
    if (result.success) {
      setMovements(result.data as Movement[]);
    }
    setLoadingHistory(false);
  };

  const signedQuantity = mode === "add" ? quantity : -quantity;
  const newStock = variant.stock_quantity + signedQuantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (newStock < 0) {
      return toast.error("Stock cannot go below zero");
    }
    if (quantity === 0) {
      return toast.error("Quantity must be greater than 0");
    }

    startTransition(async () => {
      const result = await adjustStock({
        variantId: variant.id,
        type,
        quantity: signedQuantity,
        reason: reason || undefined,
      });

      if (result.success) {
        toast.success(
          `Stock updated: ${result.stockBefore} → ${result.stockAfter}`,
        );
        setJustUpdated(true);
        setTimeout(() => setJustUpdated(false), 1500);
        router.refresh();
        setReason("");
        setQuantity(1);
        await loadHistory();
      } else {
        toast.error(result.error || "Failed to adjust stock");
      }
    });
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    background: "var(--bg2)",
    border: "1px solid var(--line)",
    color: "var(--ink)",
    borderRadius: 10,
    padding: "10px 16px",
    font: "400 13px Archivo,sans-serif",
    outline: "none",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    font: "600 10px Archivo,sans-serif",
    textTransform: "uppercase",
    letterSpacing: "0.25em",
    color: "var(--ink2)",
    marginBottom: 8,
  };

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdropClick}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, overflowY: "auto" }}
    >
      <div
        ref={modalRef}
        style={{ background: "var(--bg)", border: "1px solid var(--line)", borderRadius: 20, maxWidth: 512, width: "100%", maxHeight: "92vh", overflow: "hidden", display: "flex", flexDirection: "column", position: "relative" }}
      >
        {/* HEADER */}
        <div style={{ position: "sticky", top: 0, zIndex: 10, background: "var(--bg)", borderBottom: "1px solid var(--line)", padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12, minWidth: 0, flex: 1 }}>
            <div style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 10, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Package style={{ width: 16, height: 16, color: "var(--ink2)" }} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ font: "700 15px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>Adjust Stock</h2>
              <p style={{ font: "400 12px Archivo,sans-serif", color: "var(--ink2)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {variant.products.name}
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
                {variant.color_hex && (
                  <span
                    style={{ width: 10, height: 10, borderRadius: "50%", border: "1px solid var(--line)", flexShrink: 0, background: variant.color_hex }}
                  />
                )}
                <span style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {variant.color_name || ""}
                  {variant.color_name && variant.size_name && " / "}
                  {variant.size_name || ""}
                </span>
                {variant.sku && (
                  <span style={{ font: "400 11px 'Courier New',monospace", color: "var(--ink2)" }}>· {variant.sku}</span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{ padding: 8, borderRadius: 8, background: "transparent", border: "none", color: "var(--ink2)", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
            aria-label="Close"
          >
            <X style={{ width: 20, height: 20 }} />
          </button>
        </div>

        {/* BODY */}
        <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 20, overflowY: "auto" }}>
          {/* CURRENT → NEW STOCK */}
          <div style={{ background: "var(--bg2)", border: "1px solid var(--line)", borderRadius: 14, padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, position: "relative", overflow: "hidden" }}>
            <div>
              <p style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.2em", color: "var(--ink2)", marginBottom: 4 }}>
                Current
              </p>
              <p style={{ font: "700 24px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums", margin: 0 }}>
                {variant.stock_quantity}
              </p>
            </div>

            <div style={{ width: 32, height: 1, background: "var(--line)", position: "relative" }}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--line)" }} />
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <p style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.2em", color: "var(--ink2)", marginBottom: 4 }}>
                After
              </p>
              <p
                style={{
                  font: "700 24px Archivo,sans-serif",
                  fontVariantNumeric: "tabular-nums",
                  margin: 0,
                  color: newStock < 0 ? "#C0392B" : newStock === 0 ? "#B8911A" : "#0E5A3B",
                  transition: "color 300ms",
                }}
              >
                {newStock}
              </p>
            </div>

            {justUpdated && (
              <div style={{ position: "absolute", inset: 0, background: "rgba(14,90,59,0.08)", pointerEvents: "none", animation: "pulse 1s ease-in-out" }} />
            )}
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Add / Remove toggle */}
            <div>
              <label style={labelStyle}>Action</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, padding: 4, background: "var(--bg2)", border: "1px solid var(--line)", borderRadius: 12 }}>
                <button
                  type="button"
                  onClick={() => setMode("add")}
                  style={{
                    padding: "10px 0",
                    borderRadius: 8,
                    font: "600 11px Archivo,sans-serif",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    border: "1px solid",
                    cursor: "pointer",
                    transition: "all 200ms",
                    ...(mode === "add"
                      ? { background: "rgba(14,90,59,0.10)", color: "#0E5A3B", borderColor: "rgba(14,90,59,0.20)" }
                      : { background: "transparent", color: "var(--ink2)", borderColor: "transparent" }),
                  }}
                >
                  <Plus style={{ width: 14, height: 14 }} />
                  Add Stock
                </button>
                <button
                  type="button"
                  onClick={() => setMode("remove")}
                  style={{
                    padding: "10px 0",
                    borderRadius: 8,
                    font: "600 11px Archivo,sans-serif",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    border: "1px solid",
                    cursor: "pointer",
                    transition: "all 200ms",
                    ...(mode === "remove"
                      ? { background: "rgba(192,57,43,0.08)", color: "#C0392B", borderColor: "rgba(192,57,43,0.16)" }
                      : { background: "transparent", color: "var(--ink2)", borderColor: "transparent" }),
                  }}
                >
                  <Minus style={{ width: 14, height: 14 }} />
                  Remove Stock
                </button>
              </div>
            </div>

            {/* Quantity */}
            <div>
              <label style={labelStyle}>Quantity</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                style={{ ...inputStyle, fontVariantNumeric: "tabular-nums" }}
              />
            </div>

            {/* Reason type */}
            <div>
              <label style={labelStyle}>Reason</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                style={{ ...inputStyle, appearance: "none" }}
              >
                {mode === "add" ? (
                  <>
                    <option value="purchase">Restock from supplier</option>
                    <option value="adjustment">Inventory correction</option>
                  </>
                ) : (
                  <>
                    <option value="adjustment">Inventory correction</option>
                    <option value="damage">Damaged / written off</option>
                  </>
                )}
              </select>
            </div>

            {/* Note */}
            <div>
              <label style={labelStyle}>Note (optional)</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={2}
                placeholder="e.g. Received shipment #12345"
                style={{ ...inputStyle, resize: "none" }}
              />
            </div>

            {/* Negative warning */}
            {newStock < 0 && (
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "12px 14px", background: "rgba(192,57,43,0.06)", border: "1px solid rgba(192,57,43,0.16)", borderRadius: 10 }}>
                <AlertTriangle style={{ width: 14, height: 14, color: "#C0392B", marginTop: 2, flexShrink: 0 }} />
                <p style={{ font: "400 13px Archivo,sans-serif", color: "#C0392B", margin: 0 }}>
                  Cannot reduce stock below zero
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={isPending || newStock < 0}
              style={{
                width: "100%",
                height: 44,
                borderRadius: 999,
                font: "600 11px Archivo,sans-serif",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                border: "none",
                cursor: isPending || newStock < 0 ? "not-allowed" : "pointer",
                transition: "all 300ms",
                ...(justUpdated
                  ? { background: "rgba(14,90,59,0.10)", color: "#0E5A3B" }
                  : isPending || newStock < 0
                    ? { background: "var(--bg2)", color: "var(--ink2)" }
                    : { background: "var(--ink)", color: "var(--bg)" }),
              }}
            >
              {isPending ? (
                <>
                  <Loader2 style={{ width: 14, height: 14 }} className="animate-spin" />
                  UPDATING...
                </>
              ) : justUpdated ? (
                <>
                  <CheckCircle2 style={{ width: 14, height: 14 }} />
                  UPDATED
                </>
              ) : (
                "CONFIRM ADJUSTMENT"
              )}
            </button>
          </form>

          {/* HISTORY */}
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <History style={{ width: 14, height: 14, color: "var(--ink2)" }} />
              <h3 style={{ font: "600 13px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>
                Recent Movements
              </h3>
              {movements.length > 0 && (
                <span style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--ink2)", background: "var(--bg2)", border: "1px solid var(--line)", padding: "2px 8px", borderRadius: 999 }}>
                  {movements.length}
                </span>
              )}
            </div>

            {loadingHistory ? (
              <div style={{ display: "flex", justifyContent: "center", padding: "24px 0" }}>
                <Loader2 style={{ width: 20, height: 20, color: "var(--ink2)" }} className="animate-spin" />
              </div>
            ) : movements.length === 0 ? (
              <div style={{ textAlign: "center", padding: "24px 0" }}>
                <p style={{ font: "400 12px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>
                  No movements yet for this variant
                </p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 0, maxHeight: 256, overflowY: "auto" }}>
                {movements.map((m, idx) => {
                  const isPositive = m.quantity > 0;
                  return (
                    <div
                      key={m.id}
                      style={{
                        padding: "12px 0",
                        borderBottom: idx < movements.length - 1 ? "1px solid var(--line)" : "none",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ font: "700 13px Archivo,sans-serif", fontVariantNumeric: "tabular-nums", color: isPositive ? "#0E5A3B" : "#C0392B" }}>
                          {isPositive ? "+" : ""}{m.quantity}
                        </span>
                        <span style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", fontVariantNumeric: "tabular-nums" }}>
                          {m.stock_before} → {m.stock_after}
                        </span>
                        <span
                          style={{
                            ...movementTypeBadgeStyle(m.type),
                            font: "600 10px Archivo,sans-serif",
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                            padding: "2px 8px",
                            borderRadius: 999,
                          }}
                        >
                          {m.type}
                        </span>
                      </div>
                      {m.reason && (
                        <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6, marginBottom: 0 }}>
                          {m.reason}
                        </p>
                      )}
                      <p style={{ font: "400 10px Archivo,sans-serif", color: "var(--ink2)", opacity: 0.6, marginTop: 4, marginBottom: 0 }}>
                        {new Date(m.created_at).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        {m.profiles?.full_name && ` · ${m.profiles.full_name}`}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
