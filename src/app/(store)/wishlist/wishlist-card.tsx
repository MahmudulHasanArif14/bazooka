"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { ShoppingBag, Trash2 } from "lucide-react";
import { removeFromWishlist } from "@/actions/wishlist";
import { addToCart } from "@/actions/cart";
import { useCart } from "@/hooks/use-cart";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function WishlistCard({ item }: { item: any }) {
  const product = item.products;
  const { addItem } = useCart();
  const router = useRouter();
  const [removing, startRemove] = useTransition();
  const [adding, setAdding] = useState(false);

  const primaryImage =
    product.product_images?.find((i: any) => i.is_primary)?.image_url ||
    product.product_images?.[0]?.image_url ||
    "/assets/heroLeft.webp";

  const totalStock =
    product.product_variants?.reduce(
      (sum: number, v: any) => sum + (v.stock_quantity || 0),
      0,
    ) || 0;

  const inStock = totalStock > 0;
  const firstVariant = product.product_variants?.find(
    (v: any) => v.stock_quantity > 0,
  );

  const discount =
    product.compare_at_price && product.compare_at_price > product.base_price
      ? Math.round((1 - product.base_price / product.compare_at_price) * 100)
      : 0;

  const handleRemove = () => {
    startRemove(async () => {
      const result = await removeFromWishlist(product.id);
      if (result.success) {
        toast.success("Removed from wishlist");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to remove");
      }
    });
  };

  const handleAddToCart = async () => {
    if (!firstVariant) return toast.error("Out of stock");
    setAdding(true);

    addItem({
      variantId: firstVariant.id,
      quantity: 1,
      name: product.name,
      price: product.base_price,
      image: primaryImage,
      color: firstVariant.color_name,
    });

    await addToCart(firstVariant.id, 1);
    toast.success("Added to bag!");
    setAdding(false);
  };

  return (
    <div
      className="rounded-[22px] overflow-hidden transition-all duration-300 hover:shadow-md group"
      style={{
        background: "var(--card)",
        border: "1px solid var(--line)",
      }}
    >
      {/* Image */}
      <Link
        href={`/products/${product.slug}`}
        className="block relative aspect-[4/5] overflow-hidden"
        style={{ background: "var(--bg)" }}
      >
        <Image
          src={primaryImage}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Discount badge */}
        {discount > 0 && (
          <span
            className="absolute top-3 left-3 text-[10px] px-2 py-1 rounded-full font-bold z-10"
            style={{
              background: "var(--mustard)",
              color: "#1D1A10",
            }}
          >
            -{discount}%
          </span>
        )}

        {/* Out of stock overlay */}
        {!inStock && (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ background: "var(--scrim)" }}
          >
            <span
              className="text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full"
              style={{
                background: "var(--card)",
                color: "var(--ink)",
                border: "1px solid var(--line)",
              }}
            >
              OUT OF STOCK
            </span>
          </div>
        )}

        {/* Remove button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            handleRemove();
          }}
          disabled={removing}
          className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-50 z-10"
          style={{
            background: "var(--bg)",
            border: "1px solid var(--line)",
            color: "var(--ink)",
          }}
          title="Remove from wishlist"
          aria-label="Remove from wishlist"
        >
          {removing ? (
            <span
              className="w-3.5 h-3.5 border-2 rounded-full animate-spin"
              style={{
                borderColor: "var(--line)",
                borderTopColor: "var(--ink)",
              }}
            />
          ) : (
            <Trash2 className="w-4 h-4" />
          )}
        </button>
      </Link>

      {/* Info */}
      <div className="p-4 md:p-5 space-y-3">
        <Link href={`/products/${product.slug}`}>
          <h3
            className="font-semibold text-sm line-clamp-2 leading-snug hover:underline transition"
            style={{ color: "var(--ink)" }}
          >
            {product.name}
          </h3>
        </Link>

        {/* Price */}
        <div className="flex items-center gap-2">
          <span
            className="font-bold tabular-nums"
            style={{ color: "var(--ink)" }}
          >
            ৳{product.base_price?.toLocaleString()}
          </span>
          {product.compare_at_price &&
            product.compare_at_price > product.base_price && (
              <span
                className="line-through text-sm tabular-nums"
                style={{ color: "var(--ink2)" }}
              >
                ৳{product.compare_at_price?.toLocaleString()}
              </span>
            )}
        </div>

        {/* Add to bag */}
        <button
          onClick={handleAddToCart}
          disabled={!inStock || adding}
          className="w-full py-2.5 rounded-full text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98] cursor-pointer"
          style={{
            background: inStock ? "var(--ink)" : "var(--bg2)",
            color: inStock ? "var(--bg)" : "var(--ink2)",
            border: "none",
          }}
        >
          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
          {adding ? "ADDING..." : inStock ? "ADD TO BAG" : "OUT OF STOCK"}
        </button>
      </div>
    </div>
  );
}
