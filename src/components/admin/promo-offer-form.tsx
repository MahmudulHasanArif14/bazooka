"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createPromoOffer, updatePromoOffer } from "@/actions/promo-offers";
import { Upload, X, Loader2 } from "lucide-react";
import Image from "next/image";

interface PromoOffer {
  id: string;
  badge_text: string | null;
  title: string;
  subtitle: string | null;
  description: string | null;
  promo_code: string | null;
  cta_text: string;
  cta_link: string;
  image_url: string | null;
  bg_color: string;
  text_color: string;
  is_active: boolean;
  sort_order: number;
}

interface Props {
  offer?: PromoOffer;
}

const field: React.CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: 10,
  border: "1px solid var(--line)",
  background: "var(--bg)",
  color: "var(--ink)",
  font: "400 14px Archivo,sans-serif",
  outline: "none",
  boxSizing: "border-box",
};

const label: React.CSSProperties = {
  display: "block",
  font: "600 12px Archivo,sans-serif",
  color: "var(--ink2)",
  textTransform: "uppercase" as const,
  letterSpacing: "0.08em",
  marginBottom: 6,
};

export default function PromoOfferForm({ offer }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(offer?.image_url || null);
  const fileRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const isEdit = !!offer;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        if (isEdit) {
          await updatePromoOffer(offer!.id, formData);
        } else {
          await createPromoOffer(formData);
        }
      } catch (err: any) {
        setError(err.message || "Something went wrong");
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Badge + Title */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 16 }}>
          <div>
            <label style={label}>Badge text</label>
            <input
              name="badge_text"
              defaultValue={offer?.badge_text || ""}
              placeholder="e.g. LIMITED TIME"
              style={field}
            />
          </div>
          <div>
            <label style={label}>Title *</label>
            <input
              name="title"
              required
              defaultValue={offer?.title || ""}
              placeholder="e.g. 20% OFF"
              style={field}
            />
          </div>
        </div>

        {/* Subtitle */}
        <div>
          <label style={label}>Subtitle</label>
          <input
            name="subtitle"
            defaultValue={offer?.subtitle || ""}
            placeholder="e.g. ALL BAGS THIS WEEKEND"
            style={field}
          />
        </div>

        {/* Description */}
        <div>
          <label style={label}>Description</label>
          <textarea
            name="description"
            defaultValue={offer?.description || ""}
            placeholder="Short body text shown on the offer card..."
            rows={3}
            style={{ ...field, resize: "vertical" }}
          />
        </div>

        {/* Promo code */}
        <div>
          <label style={label}>Promo code</label>
          <input
            name="promo_code"
            defaultValue={offer?.promo_code || ""}
            placeholder="e.g. SAVE20"
            style={{ ...field, fontFamily: "monospace", letterSpacing: "0.1em", textTransform: "uppercase" }}
          />
        </div>

        {/* CTA */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <label style={label}>Button text</label>
            <input
              name="cta_text"
              required
              defaultValue={offer?.cta_text || "Shop now"}
              style={field}
            />
          </div>
          <div>
            <label style={label}>Button link</label>
            <input
              name="cta_link"
              required
              defaultValue={offer?.cta_link || "/products"}
              placeholder="/products"
              style={field}
            />
          </div>
        </div>

        {/* Colors */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <label style={label}>Card background color</label>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <input
                type="color"
                name="bg_color"
                defaultValue={offer?.bg_color || "#1B4332"}
                style={{ width: 44, height: 44, borderRadius: 8, border: "1px solid var(--line)", padding: 2, background: "var(--bg)", cursor: "pointer" }}
              />
              <input
                type="text"
                placeholder="#1B4332"
                defaultValue={offer?.bg_color || "#1B4332"}
                style={{ ...field, flex: 1 }}
                onChange={(e) => {
                  const colorInput = e.currentTarget.closest("div")?.querySelector("input[type=color]") as HTMLInputElement;
                  if (colorInput) colorInput.value = e.target.value;
                }}
              />
            </div>
          </div>
          <div>
            <label style={label}>Text color</label>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <input
                type="color"
                name="text_color"
                defaultValue={offer?.text_color || "#ffffff"}
                style={{ width: 44, height: 44, borderRadius: 8, border: "1px solid var(--line)", padding: 2, background: "var(--bg)", cursor: "pointer" }}
              />
              <input
                type="text"
                placeholder="#ffffff"
                defaultValue={offer?.text_color || "#ffffff"}
                style={{ ...field, flex: 1 }}
                onChange={(e) => {
                  const colorInput = e.currentTarget.closest("div")?.querySelector("input[type=color]") as HTMLInputElement;
                  if (colorInput) colorInput.value = e.target.value;
                }}
              />
            </div>
          </div>
        </div>

        {/* Image */}
        <div>
          <label style={label}>Offer image</label>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {/* File upload */}
            <input
              type="file"
              name="image_file"
              ref={fileRef}
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
            {/* Hidden url field keeps existing url when no new file chosen */}
            <input type="hidden" name="image_url" value={offer?.image_url || ""} />

            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 8,
                  padding: "9px 16px", borderRadius: 10,
                  border: "1px solid var(--line)", background: "var(--card)",
                  color: "var(--ink2)", font: "500 13px Archivo,sans-serif",
                  cursor: "pointer",
                }}
              >
                <Upload style={{ width: 16, height: 16 }} />
                Upload image
              </button>
              {previewUrl && (
                <button
                  type="button"
                  onClick={() => { setPreviewUrl(null); if (fileRef.current) fileRef.current.value = ""; }}
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 12px", borderRadius: 10, border: "1px solid var(--line)", background: "var(--card)", color: "var(--ink2)", font: "500 13px Archivo,sans-serif", cursor: "pointer" }}
                >
                  <X style={{ width: 14, height: 14 }} /> Remove
                </button>
              )}
            </div>

            {previewUrl && (
              <div style={{ position: "relative", width: "100%", height: 180, borderRadius: 12, overflow: "hidden", border: "1px solid var(--line)" }}>
                <Image src={previewUrl} alt="Preview" fill style={{ objectFit: "cover" }} unoptimized />
              </div>
            )}
          </div>
        </div>

        {/* Sort + Active */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <label style={label}>Sort order</label>
            <input
              type="number"
              name="sort_order"
              defaultValue={offer?.sort_order ?? 0}
              min={0}
              style={field}
            />
          </div>
          <div>
            <label style={label}>Status</label>
            <select name="is_active" defaultValue={offer?.is_active !== false ? "true" : "false"} style={field}>
              <option value="true">Active — visible on site</option>
              <option value="false">Hidden</option>
            </select>
          </div>
        </div>

        {error && (
          <p style={{ color: "#dc2626", font: "500 13px Archivo,sans-serif", padding: "10px 14px", borderRadius: 10, background: "#fef2f2", border: "1px solid #fecaca" }}>
            {error}
          </p>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: 12, paddingTop: 8 }}>
          <button
            type="submit"
            disabled={isPending}
            style={{
              height: 44, padding: "0 24px", borderRadius: 11,
              background: "var(--ink)", color: "var(--bg)",
              font: "600 14px Archivo,sans-serif", border: "none",
              cursor: isPending ? "not-allowed" : "pointer",
              opacity: isPending ? 0.7 : 1,
              display: "inline-flex", alignItems: "center", gap: 8,
            }}
          >
            {isPending && <Loader2 style={{ width: 16, height: 16 }} className="animate-spin" />}
            {isEdit ? "Save changes" : "Create offer"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/promo-offers")}
            style={{
              height: 44, padding: "0 20px", borderRadius: 11,
              background: "transparent", border: "1px solid var(--line)",
              color: "var(--ink2)", font: "500 14px Archivo,sans-serif",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
