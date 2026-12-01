"use client";

import { useState, useTransition } from "react";
import { Heart, Loader2 } from "lucide-react";
import { toggleWishlist } from "@/actions/wishlist";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function WishlistButton({
  productId,
  isInWishlist = false,
  variant = "icon",
}: {
  productId: string;
  isInWishlist?: boolean;
  variant?: "icon" | "full";
}) {
  const [inWishlist, setInWishlist] = useState(isInWishlist);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isPending) return;

    const previous = inWishlist;
    setInWishlist(!previous); // optimistic update

    startTransition(async () => {
      const result = await toggleWishlist(productId);

      if (result.success) {
        toast.success(
          result.added ? "Saved to wishlist" : "Removed from wishlist",
        );
        router.refresh();
      } else {
        setInWishlist(previous);
        toast.error(result.error || "Failed to update wishlist");
      }
    });
  };

  // FULL VARIANT
  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
        className="flex items-center justify-center gap-2 px-5 py-4 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-200 w-full cursor-pointer active:scale-[0.98]"
        style={{
          border: "1px solid var(--line)",
          background: inWishlist ? "var(--brown)" : "var(--card)",
          color: inWishlist ? "var(--mustard)" : "var(--ink)",
        }}
      >
        {isPending ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Heart
            className={`w-4 h-4 transition-transform duration-200 ${
              inWishlist ? "fill-current" : ""
            }`}
          />
        )}
        <span>{inWishlist ? "SAVED" : "WISHLIST"}</span>
      </button>
    );
  }

  // ICON VARIANT
  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
      title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
      className="relative grid place-items-center rounded-full transition-transform duration-200 hover:scale-105 active:scale-90 cursor-pointer"
      style={{
        width: 44,
        height: 44,
        background: "var(--bg)",
        border: "1px solid var(--line)",
        color: inWishlist ? "var(--brown)" : "var(--ink)",
      }}
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Heart
          className={`w-5 h-5 transition-all duration-200 ${
            inWishlist ? "fill-current" : ""
          }`}
        />
      )}
    </button>
  );
}
