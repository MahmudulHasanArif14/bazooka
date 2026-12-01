"use client";

import { useState, useTransition } from "react";
import { X, AlertTriangle, Loader2, Check } from "lucide-react";
import { cancelOrder } from "@/actions/account";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function CancelOrderButton({
  orderId,
  orderNumber,
  redirectTo,
}: {
  orderId: string;
  orderNumber: string;
  redirectTo?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [justCancelled, setJustCancelled] = useState(false);
  const router = useRouter();

  const handleConfirm = () => {
    startTransition(async () => {
      const result = await cancelOrder(orderId);
      if (result.success) {
        toast.success(`${orderNumber} cancelled`);
        setJustCancelled(true);
        setConfirming(false);
        setTimeout(() => {
          if (redirectTo) {
            router.push(redirectTo);
            router.refresh();
          } else {
            router.refresh();
          }
        }, 300);
      } else {
        toast.error(result.error || "Failed to cancel");
        setConfirming(false);
      }
    });
  };

  if (confirming) {
    return (
      <div
        className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 animate-in fade-in slide-in-from-right-2 duration-200 flex-wrap"
        style={{
          background: "rgba(178,58,42,0.06)",
          border: "1px solid rgba(178,58,42,0.2)",
        }}
      >
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: "#B23A2A" }} />
        <span className="text-xs whitespace-nowrap" style={{ color: "#B23A2A" }}>
          Cancel?
        </span>
        <button
          onClick={handleConfirm}
          disabled={isPending}
          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-medium px-2.5 py-1 rounded transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: "#B23A2A", color: "#fff" }}
        >
          {isPending ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" />
              ...
            </>
          ) : (
            "Yes"
          )}
        </button>
        <button
          onClick={() => setConfirming(false)}
          disabled={isPending}
          className="inline-flex items-center justify-center w-6 h-6 rounded transition-all duration-200 disabled:opacity-50"
          style={{ color: "var(--ink2)" }}
          title="Cancel"
          aria-label="Cancel"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  if (justCancelled) {
    return (
      <div
        className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 animate-in fade-in duration-200"
        style={{
          background: "rgba(14,90,59,0.08)",
          border: "1px solid rgba(14,90,59,0.2)",
        }}
      >
        <Check className="w-3.5 h-3.5 shrink-0" style={{ color: "#0E5A3B" }} />
        <span className="text-xs whitespace-nowrap font-medium" style={{ color: "#0E5A3B" }}>
          Cancelled
        </span>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all duration-200"
      style={{
        color: "#B23A2A",
        border: "1px solid rgba(178,58,42,0.2)",
        background: "transparent",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(178,58,42,0.06)";
        e.currentTarget.style.borderColor = "rgba(178,58,42,0.4)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
        e.currentTarget.style.borderColor = "rgba(178,58,42,0.2)";
      }}
      title={`Cancel ${orderNumber}`}
    >
      <X className="w-3 h-3" />
      Cancel order
    </button>
  );
}
