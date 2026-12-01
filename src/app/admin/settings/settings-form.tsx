"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { updateSettings } from "@/actions/settings";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Save, Loader2, CheckCircle2 } from "lucide-react";

type Setting = {
  id: string;
  key: string;
  value: string | null;
  type: string;
  category: string;
  description: string | null;
};

const CATEGORY_LABEL: Record<string, string> = {
  general: "General",
  shipping: "Shipping & Delivery",
  social: "Social Links",
  seo: "SEO",
};

export default function SettingsForm({ initialSettings }: { initialSettings: Setting[] }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const initialValues = initialSettings.reduce<Record<string, string>>((acc, s) => {
    acc[s.key] = s.value ?? "";
    return acc;
  }, {});

  const { register, handleSubmit } = useForm<Record<string, string>>({ defaultValues: initialValues });

  const onSubmit = async (data: Record<string, string>) => {
    setIsSubmitting(true);
    const result = await updateSettings(data);
    setIsSubmitting(false);
    if (result.success) {
      toast.success("Settings saved");
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2000);
      router.refresh();
    } else {
      toast.error(result.error || "Failed to save settings");
    }
  };

  const byCategory = initialSettings.reduce<Record<string, Setting[]>>((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s);
    return acc;
  }, {});

  const inputStyle: React.CSSProperties = {
    width: "100%", boxSizing: "border-box",
    background: "var(--bg2)", border: "1px solid var(--line)",
    color: "var(--ink)", borderRadius: 10,
    padding: "11px 16px", font: "400 13px Archivo,sans-serif", outline: "none",
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {Object.entries(byCategory).map(([category, settings]) => {
        const label = CATEGORY_LABEL[category] || category.charAt(0).toUpperCase() + category.slice(1);
        return (
          <div
            key={category}
            style={{ padding: "24px 28px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", display: "flex", flexDirection: "column", gap: 24 }}
          >
            {/* Section header */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, paddingBottom: 16, borderBottom: "1px solid var(--line)" }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#0E5A3B", flexShrink: 0 }} />
              <h2 style={{ font: "700 16px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>{label}</h2>
            </div>

            {/* Fields */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {settings.map((setting) => (
                <div key={setting.key}>
                  <label style={{ display: "block", font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--ink2)", marginBottom: 8 }}>
                    {formatLabel(setting.key)}
                  </label>

                  {setting.type === "boolean" ? (
                    <select
                      {...register(setting.key)}
                      style={{ ...inputStyle }}
                    >
                      <option value="true">Enabled</option>
                      <option value="false">Disabled</option>
                    </select>
                  ) : setting.type === "number" ? (
                    <input
                      type="number"
                      {...register(setting.key)}
                      style={{ ...inputStyle, fontVariantNumeric: "tabular-nums" }}
                    />
                  ) : setting.key.includes("color") ? (
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <input
                        type="color"
                        {...register(setting.key)}
                        style={{ width: 48, height: 48, borderRadius: 10, cursor: "pointer", border: "1px solid var(--line)", background: "transparent", flexShrink: 0 }}
                      />
                      <input
                        {...register(setting.key)}
                        style={{ ...inputStyle, flex: 1, fontFamily: "'Courier New',monospace", textTransform: "uppercase" }}
                      />
                    </div>
                  ) : setting.key.includes("description") || setting.key.includes("text") ? (
                    <textarea
                      {...register(setting.key)}
                      rows={3}
                      style={{ ...inputStyle, resize: "none" }}
                    />
                  ) : (
                    <input {...register(setting.key)} style={inputStyle} />
                  )}

                  {setting.description && (
                    <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
                      {setting.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Sticky Save Bar */}
      <div style={{ position: "sticky", bottom: 16, zIndex: 10 }}>
        <div style={{ background: "var(--bg)", backdropFilter: "blur(12px)", border: "1px solid var(--line)", borderRadius: 18, padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", boxShadow: "0 8px 32px rgba(0,0,0,0.12)" }}>
          <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>
            Changes go live immediately across the storefront.
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              height: 44, padding: "0 24px", borderRadius: 999,
              font: "600 11px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em",
              cursor: isSubmitting ? "not-allowed" : "pointer", border: "none",
              background: justSaved ? "rgba(14,90,59,0.10)" : "var(--ink)",
              color: justSaved ? "#0E5A3B" : "var(--bg)",
              opacity: isSubmitting ? 0.7 : 1,
            }}
          >
            {isSubmitting ? (
              <><Loader2 style={{ width: 14, height: 14 }} className="animate-spin" /> Saving...</>
            ) : justSaved ? (
              <><CheckCircle2 style={{ width: 14, height: 14 }} /> Saved</>
            ) : (
              <><Save style={{ width: 14, height: 14 }} /> Save Settings</>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

function formatLabel(key: string): string {
  return key.split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}
