"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Loader2 } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/hooks/use-cart";
import { addToCart } from "@/actions/cart";
import { trackEvent } from "@/lib/analytics/track";
import { toast } from "sonner";
import WishlistButton from "./wishlist-button";

export default function ProductCard({
  product,
  isInWishlist = false,
}: {
  product: any;
  isInWishlist?: boolean;
}) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);

  const primaryImage =
    product.product_images?.find((i: any) => i.is_primary)?.image_url ||
    product.product_images?.[0]?.image_url ||
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=400";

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

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!firstVariant || adding) return;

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

    trackEvent("add_to_cart", {
      product_id: product.id,
      variant_id: firstVariant.id,
      product_name: product.name,
      price: product.base_price,
      quantity: 1,
    });

    toast.success("Added to bag!");
    setAdding(false);
  };

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block transition-transform duration-500 hover:-translate-y-1"
    >
      {/* IMAGE CONTAINER */}
      <div
        className="relative overflow-hidden mb-3.5 transition-shadow duration-500 group-hover:shadow-lg"
        style={{
          aspectRatio: "4/5",
          borderRadius: 22,
          background: "var(--card)",
          border: "1px solid var(--line)",
        }}
      >
        <Image
          src={primaryImage}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />

        {/* Sale badge */}
        {discount > 0 && (
          <span
            className="absolute top-3 left-3 z-10 pointer-events-none"
            style={{
              height: 26,
              padding: "0 10px",
              borderRadius: 999,
              background: "var(--mustard)",
              color: "#1D1A10",
              font: "700 12px/26px var(--font-archivo), sans-serif",
            }}
          >
            Sale
          </span>
        )}

        {/* Out of stock overlay */}
        {!inStock && (
          <div
            className="absolute inset-0 flex items-center justify-center z-10"
            style={{ background: "var(--scrim)" }}
          >
            <span
              style={{
                font: "700 12px var(--font-archivo), sans-serif",
                letterSpacing: "0.1em",
                color: "var(--onGreen)",
                border: "1px solid rgba(255,255,255,0.3)",
                padding: "6px 14px",
                borderRadius: 999,
              }}
            >
              OUT OF STOCK
            </span>
          </div>
        )}

        {/* Wishlist */}
        <div className="absolute top-2.5 right-2.5 z-20">
          <WishlistButton productId={product.id} isInWishlist={isInWishlist} />
        </div>

        {/* Add to bag pill on image */}
        {inStock && (
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={adding}
            className="absolute right-2.5 bottom-2.5 z-20 flex items-center gap-2 transition-transform duration-150 active:scale-[0.96] opacity-0 md:group-hover:opacity-100 md:translate-y-1 md:group-hover:translate-y-0 transition-all duration-300"
            style={{
              height: 44,
              padding: "0 16px 0 12px",
              borderRadius: 999,
              background: "var(--ink)",
              color: "var(--bg)",
              font: "600 13px var(--font-archivo), sans-serif",
              border: "none",
              cursor: "pointer",
            }}
          >
            {adding ? (
              <>
                <Loader2 className="w-[18px] h-[18px] animate-spin" />
                Adding…
              </>
            ) : (
              <>
                <ShoppingBag className="w-[18px] h-[18px]" />
                Add to bag
              </>
            )}
          </button>
        )}
      </div>

      {/* INFO */}
      <button
        className="text-left w-full flex flex-col gap-1.5"
        style={{
          background: "none",
          border: "none",
          padding: "0 4px",
          color: "inherit",
          cursor: "pointer",
          fontFamily: "var(--font-archivo), sans-serif",
        }}
        tabIndex={-1}
      >
        {/* Category */}
        {product.categories?.name && (
          <span
            style={{
              font: "500 12px var(--font-archivo), sans-serif",
              color: "var(--ink2)",
              letterSpacing: "0.01em",
            }}
          >
            {product.categories.name}
          </span>
        )}

        {/* Name */}
        <span
          className="line-clamp-2"
          style={{
            fontWeight: 600,
            fontSize: 16,
            fontStretch: "112%",
            lineHeight: 1.25,
            letterSpacing: "-0.01em",
          }}
        >
          {product.name}
        </span>

        {/* Price + Rating */}
        <span className="flex items-center gap-2 flex-wrap mt-0.5">
          <span className="price">৳{product.base_price?.toLocaleString()}</span>
          {product.compare_at_price &&
            product.compare_at_price > product.base_price && (
              <span className="price-compare">
                ৳{product.compare_at_price?.toLocaleString()}
              </span>
            )}
        </span>

        {/* Color dots */}
        {product.product_variants?.length > 0 && (
          <span className="flex gap-2 mt-1">
            {Array.from(
              new Set(product.product_variants.map((v: any) => v.color_hex)),
            )
              .filter(Boolean)
              .slice(0, 5)
              .map((hex: any) => (
                <span
                  key={hex}
                  title={
                    product.product_variants.find((v: any) => v.color_hex === hex)
                      ?.color_name || ""
                  }
                  className="rounded-full block flex-shrink-0"
                  style={{
                    width: 16,
                    height: 16,
                    backgroundColor: hex,
                    /* ring: contrasting border so light neutrals stay visible */
                    boxShadow:
                      "0 0 0 1.5px var(--line), 0 0 0 2.5px var(--bg)",
                  }}
                />
              ))}
          </span>
        )}
      </button>
    </Link>
  );
}
