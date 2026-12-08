import { createClient } from "@/lib/supabase/server";
import { Settings2, Zap } from "lucide-react";
import SettingsForm from "./settings-form";
import FadeIn from "@/components/animation/fade-in";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const supabase = await createClient();

  const { data: settings } = await supabase
    .from("site_settings")
    .select("*")
    .order("category")
    .order("key");

  const settingCount = settings?.length || 0;

  return (
    <div style={{ padding: "clamp(16px,3vw,32px)", display: "flex", flexDirection: "column", gap: 20, maxWidth: 800 }}>
      {/* Header */}
      <FadeIn y={16}>
        <div>
          <p style={{ font: "500 12px Archivo,sans-serif", color: "var(--ink2)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
            Configuration
          </p>
          <h1 style={{ font: "800 clamp(20px,2.5vw,28px)/1.1 Archivo,sans-serif", fontStretch: "115%", letterSpacing: "-0.02em", color: "var(--ink)", margin: 0 }}>
            Site Settings
          </h1>
          <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", marginTop: 4, maxWidth: 480 }}>
            Manage your store details. Changes are visible on the storefront immediately.
          </p>

          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, font: "400 12px Archivo,sans-serif", color: "var(--ink2)" }}>
              <Settings2 style={{ width: 13, height: 13 }} />
              <span style={{ color: "var(--ink)", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{settingCount}</span>
              {" "}settings
            </div>
            <div style={{ width: 1, height: 14, background: "var(--line)" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 6, font: "400 12px Archivo,sans-serif", color: "var(--ink2)" }}>
              <Zap style={{ width: 13, height: 13 }} />
              Live on save
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Form */}
      <FadeIn y={16} delay={0.1}>
        <SettingsForm initialSettings={settings || []} />
      </FadeIn>
    </div>
  );
}
