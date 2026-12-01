"use client";

import { useState } from "react";
import { Trash2, AlertTriangle, X, Loader2 } from "lucide-react";
import { deleteCategory } from "@/actions/categories";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function CategoryDeleteButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    setLoading(true);
    const result = await deleteCategory(id);
    setLoading(false);

    if (result.success) {
      toast.success(`"${name}" deleted`);
      setConfirming(false);
      router.refresh();
    } else {
      toast.error(result.error || "Failed to delete");
      setConfirming(false);
    }
  };

  if (confirming) {
    return (
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          background: "rgba(192,57,43,0.06)",
          border: "1px solid rgba(192,57,43,0.20)",
          borderRadius: 10,
          padding: "6px 10px",
        }}
        className="animate-in fade-in slide-in-from-right-2 duration-200"
      >
        <AlertTriangle style={{ width: 14, height: 14, color: "#C0392B", flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: "#C0392B", whiteSpace: "nowrap" }}>Delete?</span>

        <button
          onClick={handleDelete}
          disabled={loading}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            font: "600 10px Archivo,sans-serif",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            background: "#C0392B",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            padding: "5px 10px",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.5 : 1,
          }}
        >
          {loading ? (
            <>
              <Loader2 style={{ width: 12, height: 12 }} className="animate-spin" />
              ...
            </>
          ) : (
            "Confirm"
          )}
        </button>

        <button
          onClick={() => setConfirming(false)}
          disabled={loading}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 24,
            height: 24,
            borderRadius: 6,
            background: "transparent",
            border: "none",
            color: "var(--ink2)",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.5 : 1,
          }}
          title="Cancel"
        >
          <X style={{ width: 14, height: 14 }} />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      style={{
        padding: 8,
        borderRadius: 8,
        background: "transparent",
        border: "none",
        color: "var(--ink2)",
        cursor: "pointer",
      }}
      title={`Delete "${name}"`}
      aria-label={`Delete ${name}`}
    >
      <Trash2 style={{ width: 16, height: 16 }} />
    </button>
  );
}
