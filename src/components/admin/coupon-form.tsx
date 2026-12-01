"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCoupon, updateCoupon } from "@/actions/coupons";
import { toast } from "sonner";
import {
  Ticket,
  Calendar,
  Save,
  Loader2,
  Percent,
  DollarSign,
} from "lucide-react";

type CouponFormData = {
  code: string;
  description: string;
  type: "percentage" | "fixed";
  value: number;
  minimum_order_amount: number;
  maximum_discount: number | null;
  usage_limit: number | null;
  starts_at: string;
  expires_at: string | null;
  is_active: boolean;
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
  font: "600 10px Archivo,sans-serif",
  textTransform: "uppercase",
  letterSpacing: "0.25em",
  color: "var(--ink2)",
  marginBottom: 8,
  display: "block",
};

const cardStyle: React.CSSProperties = {
  background: "var(--bg)",
  border: "1px solid var(--line)",
  borderRadius: 18,
  padding: "24px 28px",
};

export default function CouponForm({ initialData }: { initialData?: any }) {
  const router = useRouter();
  const isEdit = !!initialData;

  const [formData, setFormData] = useState<CouponFormData>({
    code: initialData?.code || "",
    description: initialData?.description || "",
    type: initialData?.type || "percentage",
    value: initialData?.value || 0,
    minimum_order_amount: initialData?.minimum_order_amount || 0,
    maximum_discount: initialData?.maximum_discount || null,
    usage_limit: initialData?.usage_limit || null,
    starts_at: initialData?.starts_at
      ? new Date(initialData.starts_at).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16),
    expires_at: initialData?.expires_at
      ? new Date(initialData.expires_at).toISOString().slice(0, 16)
      : null,
    is_active: initialData?.is_active ?? true,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (field: keyof CouponFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code.trim()) {
      return toast.error("Coupon code is required");
    }
    if (formData.value <= 0) {
      return toast.error("Discount value must be greater than 0");
    }
    if (formData.type === "percentage" && formData.value > 100) {
      return toast.error("Percentage cannot exceed 100");
    }

    setIsSubmitting(true);

    const result = isEdit
      ? await updateCoupon(initialData.id, formData)
      : await createCoupon(formData);

    setIsSubmitting(false);

    if (result.success) {
      toast.success(isEdit ? "Coupon updated" : "Coupon created");
      router.push("/admin/coupons");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to save");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      {/* COUPON DETAILS */}
      <div style={{ ...cardStyle }} className="space-y-6">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            paddingBottom: 16,
            borderBottom: "1px solid var(--line)",
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              flexShrink: 0,
              borderRadius: 10,
              background: "var(--bg2)",
              border: "1px solid var(--line)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ticket style={{ width: 16, height: 16, color: "var(--ink2)" }} />
          </div>
          <h2 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>
            Coupon Details
          </h2>
        </div>

        {/* Code */}
        <div>
          <label style={labelStyle}>
            Code <span style={{ color: "#C0392B" }}>*</span>
          </label>
          <input
            value={formData.code}
            onChange={(e) => update("code", e.target.value.toUpperCase())}
            placeholder="SAVE10"
            required
            style={{ ...inputStyle, fontFamily: "'Courier New',monospace", letterSpacing: "0.1em", textTransform: "uppercase" }}
          />
          <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
            Customers will enter this at checkout
          </p>
        </div>

        {/* Description */}
        <div>
          <label style={labelStyle}>Description</label>
          <input
            value={formData.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="10% off first order"
            style={inputStyle}
          />
        </div>

        {/* Type + Value */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label style={labelStyle}>Type</label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 8,
                padding: 4,
                background: "var(--bg2)",
                border: "1px solid var(--line)",
                borderRadius: 12,
              }}
            >
              <button
                type="button"
                onClick={() => update("type", "percentage")}
                style={
                  formData.type === "percentage"
                    ? { padding: "10px 0", borderRadius: 8, font: "600 11px Archivo,sans-serif", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, background: "rgba(14,90,59,0.10)", color: "#0E5A3B", border: "1px solid rgba(14,90,59,0.20)", cursor: "pointer" }
                    : { padding: "10px 0", borderRadius: 8, font: "400 11px Archivo,sans-serif", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, background: "transparent", color: "var(--ink2)", border: "1px solid transparent", cursor: "pointer" }
                }
              >
                <Percent style={{ width: 14, height: 14 }} />%
              </button>
              <button
                type="button"
                onClick={() => update("type", "fixed")}
                style={
                  formData.type === "fixed"
                    ? { padding: "10px 0", borderRadius: 8, font: "600 11px Archivo,sans-serif", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, background: "rgba(14,90,59,0.10)", color: "#0E5A3B", border: "1px solid rgba(14,90,59,0.20)", cursor: "pointer" }
                    : { padding: "10px 0", borderRadius: 8, font: "400 11px Archivo,sans-serif", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, background: "transparent", color: "var(--ink2)", border: "1px solid transparent", cursor: "pointer" }
                }
              >
                <DollarSign style={{ width: 14, height: 14 }} />
                Tk
              </button>
            </div>
          </div>

          <div>
            <label style={labelStyle}>
              Discount Value <span style={{ color: "#C0392B" }}>*</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.value}
              onChange={(e) => update("value", Number(e.target.value))}
              required
              style={inputStyle}
              className="tabular-nums"
            />
          </div>
        </div>

        {/* Min order + Max discount */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label style={labelStyle}>Minimum Order (Tk)</label>
            <input
              type="number"
              value={formData.minimum_order_amount}
              onChange={(e) =>
                update("minimum_order_amount", Number(e.target.value))
              }
              style={inputStyle}
              className="tabular-nums"
            />
            <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
              Set to 0 for no minimum
            </p>
          </div>

          <div>
            <label style={labelStyle}>Max Discount (Tk)</label>
            <input
              type="number"
              value={formData.maximum_discount || ""}
              onChange={(e) =>
                update(
                  "maximum_discount",
                  e.target.value ? Number(e.target.value) : null,
                )
              }
              placeholder="Unlimited"
              style={inputStyle}
              className="tabular-nums"
            />
            <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
              Cap for % based discounts
            </p>
          </div>
        </div>
      </div>

      {/* SCHEDULE & LIMITS */}
      <div style={{ ...cardStyle }} className="space-y-6">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            paddingBottom: 16,
            borderBottom: "1px solid var(--line)",
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              flexShrink: 0,
              borderRadius: 10,
              background: "var(--bg2)",
              border: "1px solid var(--line)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Calendar style={{ width: 16, height: 16, color: "var(--ink2)" }} />
          </div>
          <h2 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>
            Schedule &amp; Limits
          </h2>
        </div>

        {/* Usage limit */}
        <div>
          <label style={labelStyle}>Total Usage Limit</label>
          <input
            type="number"
            value={formData.usage_limit || ""}
            onChange={(e) =>
              update(
                "usage_limit",
                e.target.value ? Number(e.target.value) : null,
              )
            }
            placeholder="Unlimited"
            style={inputStyle}
            className="tabular-nums"
          />
          <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
            Maximum times this coupon can be used
          </p>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label style={labelStyle}>Starts At</label>
            <input
              type="datetime-local"
              value={formData.starts_at}
              onChange={(e) => update("starts_at", e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Expires At</label>
            <input
              type="datetime-local"
              value={formData.expires_at || ""}
              onChange={(e) => update("expires_at", e.target.value || null)}
              style={inputStyle}
            />
            <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
              Leave empty for no expiry
            </p>
          </div>
        </div>
      </div>

      {/* ACTIVE TOGGLE */}
      <div style={cardStyle}>
        <label style={{ display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={formData.is_active}
            onChange={(e) => update("is_active", e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded"
          />
          <div>
            <p style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>Active</p>
            <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 2 }}>
              Visible and usable at checkout
            </p>
          </div>
        </label>
      </div>

      {/* SUBMIT */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "var(--ink)",
            color: "var(--bg)",
            font: "600 11px Archivo,sans-serif",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            padding: "0 20px",
            height: 44,
            borderRadius: 999,
            border: "none",
            cursor: isSubmitting ? "not-allowed" : "pointer",
            opacity: isSubmitting ? 0.5 : 1,
          }}
        >
          {isSubmitting ? (
            <>
              <Loader2 style={{ width: 14, height: 14 }} className="animate-spin" />
              SAVING...
            </>
          ) : (
            <>
              <Save style={{ width: 14, height: 14 }} />
              {isEdit ? "UPDATE COUPON" : "CREATE COUPON"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => router.push("/admin/coupons")}
          disabled={isSubmitting}
          style={{
            font: "600 11px Archivo,sans-serif",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            padding: "0 20px",
            height: 44,
            borderRadius: 999,
            background: "transparent",
            border: "1px solid var(--line)",
            color: "var(--ink2)",
            cursor: isSubmitting ? "not-allowed" : "pointer",
            opacity: isSubmitting ? 0.5 : 1,
          }}
        >
          CANCEL
        </button>
      </div>
    </form>
  );
}
