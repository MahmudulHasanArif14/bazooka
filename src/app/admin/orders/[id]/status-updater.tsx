"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatus } from "@/actions/orders-admin";
import { toast } from "sonner";
import {
  Clock,
  CheckCircle2,
  Package,
  PackageCheck,
  Truck,
  Home,
  XCircle,
  RotateCcw,
  Loader2,
  ChevronDown,
} from "lucide-react";

type StatusDef = {
  value: string;
  label: string;
  icon: React.ElementType;
  style: React.CSSProperties;
};

const STATUSES: StatusDef[] = [
  {
    value: "pending",
    label: "Pending",
    icon: Clock,
    style: { background: "rgba(242,194,50,0.14)", color: "#B8911A" },
  },
  {
    value: "confirmed",
    label: "Confirmed",
    icon: CheckCircle2,
    style: { background: "rgba(14,90,59,0.10)", color: "#0E5A3B" },
  },
  {
    value: "processing",
    label: "Processing",
    icon: Package,
    style: { background: "rgba(139,74,50,0.10)", color: "#8B4A32" },
  },
  {
    value: "packed",
    label: "Packed",
    icon: PackageCheck,
    style: { background: "rgba(13,43,32,0.06)", color: "#56625B" },
  },
  {
    value: "dispatched",
    label: "Dispatched",
    icon: Truck,
    style: { background: "rgba(242,194,50,0.14)", color: "#B8911A" },
  },
  {
    value: "delivered",
    label: "Delivered",
    icon: Home,
    style: { background: "rgba(14,90,59,0.10)", color: "#0E5A3B" },
  },
  {
    value: "cancelled",
    label: "Cancelled",
    icon: XCircle,
    style: { background: "rgba(192,57,43,0.08)", color: "#C0392B" },
  },
  {
    value: "returned",
    label: "Returned",
    icon: RotateCcw,
    style: { background: "rgba(13,43,32,0.06)", color: "#56625B" },
  },
];

const BADGE_BASE: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  font: "600 10px Archivo,sans-serif",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  padding: "5px 12px",
  borderRadius: 999,
};

export default function OrderStatusUpdater({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const [status, setStatus] = useState(currentStatus);
  const [isPending, startTransition] = useTransition();
  const [justUpdated, setJustUpdated] = useState(false);
  const router = useRouter();

  const handleChange = (newStatus: string) => {
    const previous = status;
    setStatus(newStatus);

    startTransition(async () => {
      const result = await updateOrderStatus(orderId, newStatus);

      if (result.success) {
        toast.success(`Status updated to "${newStatus}"`);
        setJustUpdated(true);
        setTimeout(() => setJustUpdated(false), 1500);
        router.refresh();
      } else {
        setStatus(previous);
        toast.error(result.error || "Failed to update status");
      }
    });
  };

  const current = STATUSES.find((s) => s.value === status) || STATUSES[0];
  const CurrentIcon = current.icon;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <label style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.25em", color: "var(--ink2)", display: "block" }}>
        Order Status
      </label>

      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        {/* Current status badge */}
        <span style={{ ...BADGE_BASE, ...current.style }}>
          <CurrentIcon style={{ width: 12, height: 12 }} />
          {current.label}
        </span>

        {/* Select dropdown */}
        <div style={{ position: "relative" }}>
          <select
            value={status}
            onChange={(e) => handleChange(e.target.value)}
            disabled={isPending}
            style={{
              appearance: "none",
              background: "var(--bg2)",
              border: "1px solid var(--line)",
              color: "var(--ink)",
              borderRadius: 10,
              padding: "9px 36px 9px 16px",
              font: "400 13px Archivo,sans-serif",
              outline: "none",
              cursor: isPending ? "not-allowed" : "pointer",
              opacity: isPending ? 0.5 : 1,
              minWidth: 160,
            }}
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <ChevronDown style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", width: 16, height: 16, color: "var(--ink2)", pointerEvents: "none" }} />
        </div>

        {isPending && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "400 12px Archivo,sans-serif", color: "var(--ink2)" }}>
            <Loader2 style={{ width: 14, height: 14 }} className="animate-spin" />
            Updating...
          </span>
        )}
        {justUpdated && !isPending && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "400 12px Archivo,sans-serif", color: "#0E5A3B" }} className="animate-in fade-in duration-300">
            <CheckCircle2 style={{ width: 14, height: 14 }} />
            Saved
          </span>
        )}
      </div>

      <p style={{ font: "400 12px Archivo,sans-serif", color: "var(--ink2)" }}>
        Changes are saved immediately and reflected for the customer.
      </p>
    </div>
  );
}
