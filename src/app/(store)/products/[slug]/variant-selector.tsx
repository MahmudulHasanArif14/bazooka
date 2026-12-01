"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/use-cart";
import { addToCart } from "@/actions/cart";
import { trackEvent } from "@/lib/analytics/track";
import { toast } from "sonner";
import { Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import WishlistButton from "@/components/products/wishlist-button";

export default function ProductVariantSelector({
  product,
  colors,
  sizes,
  variants,
  selectedColor,
  onColorChange,
  sizeLabel = "Size",
}: {
  product: any;
  colors: string[];
  sizes: string[];
  variants: any[];
  selectedColor: string | null;
  onColorChange: (color: string) => void;
  sizeLabel?: string;
}) {
  const [selectedSize, setSelectedSize] = useState<string | null>(
    sizes[0] || null,
  );
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const { addItem } = useCart();
  const router = useRouter();

  // Find matching variant
  const selectedVariant = variants.find(
    (v) =>
      (v.color_name === selectedColor || !selectedColor) &&
      (v.size_name === selectedSize || !selectedSize),
  );

  const isOutOfStock = !selectedVariant || selectedVariant.stock_quantity <= 0;
  const price = selectedVariant?.price || product.base_price;
  const maxQuantity = selectedVariant?.stock_quantity || 0;

  const variantImage =
    product.product_images?.find((img: any) => img.is_primary)?.image_url ||
    product.product_images?.[0]?.image_url;

  const handleAddToCart = async () => {
    if (!selectedVariant) return toast.error("Please select a valid variant");
    if (isOutOfStock) return toast.error("This variant is out of stock");
    if (quantity > maxQuantity)
      return toast.error(`Only ${maxQuantity} available`);

    setLoading(true);

    addItem({
      variantId: selectedVariant.id,
      quantity,
      name: product.name,
      price,
      image: variantImage,
      color: selectedColor || undefined,
      size: selectedSize || undefined,
    });

    await addToCart(selectedVariant.id, quantity);

    trackEvent("add_to_cart", {
      product_id: product.id,
      variant_id: selectedVariant.id,
      product_name: product.name,
      price,
      quantity,
    });

    toast.success(`Added ${quantity} × ${product.name} to bag!`);
    setLoading(false);
  };

  const handleBuyNow = async () => {
    if (!selectedVariant) return toast.error("Please select a valid variant");
    if (isOutOfStock) return toast.error("This variant is out of stock");

    setLoading(true);

    addItem({
      variantId: selectedVariant.id,
      quantity,
      name: product.name,
      price,
      image: variantImage,
      color: selectedColor || undefined,
      size: selectedSize || undefined,
    });

    await addToCart(selectedVariant.id, quantity);

    trackEvent("add_to_cart", {
      product_id: product.id,
      variant_id: selectedVariant.id,
      product_name: product.name,
      price,
      quantity,
      source: "buy_now",
    });

    router.push("/checkout");
  };

  return (
    <div className="space-y-6">
      {/* Price display */}
      <div className="flex items-baseline gap-3 flex-wrap">
        <span
          className="text-3xl md:text-4xl tabular-nums font-bold"
          style={{
            fontFamily: "var(--font-archivo), sans-serif",
            color: "var(--ink)",
          }}
        >
          ৳{price?.toLocaleString()}
        </span>
        {product.compare_at_price && product.compare_at_price > price && (
          <>
            <span
              className="line-through text-lg tabular-nums"
              style={{ color: "var(--ink2)" }}
            >
              ৳{product.compare_at_price?.toLocaleString()}
            </span>
            <span
              className="text-xs font-bold px-2.5 py-1 rounded-full"
              style={{
                background: "var(--mustard)",
                color: "#1D1A10",
              }}
            >
              -{Math.round((1 - price / product.compare_at_price) * 100)}%
            </span>
          </>
        )}
      </div>

      {/* Color selection */}
      {colors.length > 0 && (
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--ink)" }}
            >
              Colour Option: <span style={{ color: "var(--ink2)" }}>{selectedColor}</span>
            </h3>
          </div>
          <div className="flex gap-2 flex-wrap">
            {colors.map((color: string) => {
              const variant = variants.find((v: any) => v.color_name === color);
              const isActive = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => {
                    onColorChange(color);
                    setSelectedSize(null);
                    setQuantity(1);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer"
                  style={{
                    border: `1.5px solid ${isActive ? "var(--ink)" : "var(--line)"}`,
                    background: isActive ? "var(--card)" : "transparent",
                    color: "var(--ink)",
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                    style={{ backgroundColor: variant?.color_hex || "#888" }}
                  />
                  {color}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Size selection */}
      {sizes.length > 0 && (
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--ink)" }}
            >
              {sizeLabel}
            </h3>
          </div>
          <div className="flex gap-2 flex-wrap">
            {sizes.map((size: string) => {
              const variant = variants.find(
                (v: any) =>
                  v.size_name === size &&
                  (v.color_name === selectedColor || !selectedColor),
              );
              const isDisabled = !variant || variant.stock_quantity <= 0;
              const isActive = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    setSelectedSize(size);
                    setQuantity(1);
                  }}
                  disabled={isDisabled}
                  className="px-4 py-2 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer"
                  style={{
                    border: `1.5px solid ${isActive ? "var(--ink)" : "var(--line)"}`,
                    background: isActive ? "var(--ink)" : "var(--card)",
                    color: isActive ? "var(--bg)" : "var(--ink)",
                    opacity: isDisabled ? 0.4 : 1,
                    textDecoration: isDisabled ? "line-through" : "none",
                  }}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity selector */}
      <div>
        <label
          className="block text-xs font-semibold uppercase tracking-wider mb-3"
          style={{ color: "var(--ink)" }}
        >
          Quantity
        </label>
        <div
          className="flex items-center rounded-full w-fit overflow-hidden"
          style={{
            background: "var(--card)",
            border: "1px solid var(--line)",
          }}
        >
          <button
            type="button"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            className="p-3 transition disabled:opacity-30 cursor-pointer"
            style={{ color: "var(--ink)" }}
            aria-label="Decrease quantity"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span
            className="px-5 py-2 text-sm font-semibold min-w-[44px] text-center tabular-nums"
            style={{ color: "var(--ink)" }}
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={() =>
              setQuantity(Math.min(maxQuantity || 99, quantity + 1))
            }
            disabled={quantity >= maxQuantity}
            className="p-3 transition disabled:opacity-30 cursor-pointer"
            style={{ color: "var(--ink)" }}
            aria-label="Increase quantity"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pt-3">
        {/* Add to Bag + Wishlist */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock || loading}
            className="flex-1 py-4 rounded-full text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98] cursor-pointer"
            style={{
              background: isOutOfStock ? "var(--bg2)" : "var(--ink)",
              color: isOutOfStock ? "var(--ink2)" : "var(--bg)",
              border: "none",
            }}
          >
            <ShoppingBag className="w-4 h-4" />
            {loading ? "Adding..." : isOutOfStock ? "Out of Stock" : "Add to Bag"}
          </button>

          <div className="w-14 shrink-0">
            <WishlistButton
              productId={product.id}
              isInWishlist={product.isInWishlist || false}
            />
          </div>
        </div>

        {/* Buy Now button */}
        {!isOutOfStock && (
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={loading}
            className="w-full py-4 rounded-full text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.98] cursor-pointer"
            style={{
              background: "var(--brown)",
              color: "var(--mustard)",
              border: "none",
            }}
          >
            Buy Now
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
