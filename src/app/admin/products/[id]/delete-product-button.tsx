"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, AlertTriangle, Loader2, X } from "lucide-react";
import { deleteProduct } from "@/actions/admin";
import { toast } from "sonner";

export default function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteProduct(productId);
      if (result.success) {
        toast.success("Product deleted");
        router.push("/admin/products");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to delete");
        setConfirming(false);
      }
    });
  };

  if (confirming) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: "rgba(192,57,43,0.06)",
          border: "1px solid rgba(192,57,43,0.20)",
          borderRadius: 12,
          padding: "10px 16px",
          flexWrap: "wrap",
        }}
        className="animate-in fade-in slide-in-from-right-2 duration-200"
      >
        <AlertTriangle style={{ width: 16, height: 16, color: "#C0392B", flexShrink: 0 }} />
        <span style={{ font: "400 13px Archivo,sans-serif", color: "#C0392B", flex: 1, minWidth: 0 }}>
          Delete{" "}
          <span style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis" }}>
            &ldquo;{productName}&rdquo;
          </span>
          ?
        </span>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <button
            onClick={handleDelete}
            disabled={isPending}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              font: "600 11px Archivo,sans-serif",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              background: "#C0392B",
              color: "#fff",
              border: "none",
              padding: "7px 14px",
              borderRadius: 8,
              cursor: isPending ? "not-allowed" : "pointer",
              opacity: isPending ? 0.5 : 1,
            }}
          >
            {isPending ? (
              <>
                <Loader2 style={{ width: 11, height: 11 }} className="animate-spin" />
                Deleting...
              </>
            ) : (
              "Yes, delete"
            )}
          </button>

          <button
            onClick={() => setConfirming(false)}
            disabled={isPending}
            title="Cancel"
            aria-label="Cancel"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 32,
              height: 32,
              borderRadius: 8,
              border: "1px solid var(--line)",
              background: "var(--bg2)",
              color: "var(--ink2)",
              cursor: isPending ? "not-allowed" : "pointer",
              opacity: isPending ? 0.5 : 1,
            }}
          >
            <X style={{ width: 14, height: 14 }} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        font: "400 12px Archivo,sans-serif",
        border: "1px solid rgba(192,57,43,0.30)",
        color: "#C0392B",
        padding: "8px 14px",
        borderRadius: 10,
        background: "transparent",
        cursor: "pointer",
      }}
    >
      <Trash2 style={{ width: 13, height: 13 }} />
      Delete
    </button>
  );
}
