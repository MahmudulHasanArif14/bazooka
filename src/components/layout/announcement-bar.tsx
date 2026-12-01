import { getSettings, getBool } from "@/lib/settings";
import { X } from "lucide-react";

export default async function AnnouncementBar() {
  const settings = await getSettings();

  if (!getBool(settings.announcement_enabled, true)) return null;

  const text = settings.announcement_text || "";
  if (!text) return null;

  return (
    <div
      className="relative text-center"
      style={{
        background: "var(--ink)",
        color: "var(--bg)",
        font: "500 13px/1.3 var(--font-archivo), sans-serif",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        padding: "9px 52px",
      }}
      role="banner"
    >
      <span className="truncate max-w-[80vw]">{text}</span>

      {/* Bottom fade edge */}
      <span
        className="absolute inset-x-0 bottom-0 h-px opacity-20 pointer-events-none"
        style={{
          background: "linear-gradient(to right, transparent, var(--bg), transparent)",
        }}
        aria-hidden="true"
      />
    </div>
  );
}
