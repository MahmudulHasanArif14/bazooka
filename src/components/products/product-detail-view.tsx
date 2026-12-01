"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { gsap } from "gsap";
import ProductGallery from "./product-gallery";
import ProductVariantSelector from "@/app/(store)/products/[slug]/variant-selector";
import { getSizeLabel } from "@/lib/product-utils";

type Image = {
  id: string;
  image_url: string;
  alt_text: string | null;
  is_primary: boolean;
  sort_order: number;
  color_name: string | null;
};

export default function ProductDetailView({
  product,
  images,
  colors,
  sizes,
  variants,
}: {
  product: any;
  images: Image[];
  colors: string[];
  sizes: string[];
  variants: any[];
}) {
  const [selectedColor, setSelectedColor] = useState<string | null>(
    colors[0] || null,
  );

  const galleryRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);

  // Filter images by selected color
  const visibleImages = useMemo(() => {
    if (!selectedColor) return images;

    const target = selectedColor.toLowerCase().trim();
    const filtered = images.filter((img) => {
      if (!img.color_name) return true;
      return img.color_name.toLowerCase().trim() === target;
    });

    return filtered.length > 0 ? filtered : images;
  }, [images, selectedColor]);

  // Entrance animation
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!galleryRef.current || !infoRef.current) return;

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.fromTo(
      galleryRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.7 },
    ).fromTo(
      infoRef.current,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.7 },
      "-=0.5",
    );

    return () => {
      tl.kill();
    };
  }, []);

  const sizeLabel = getSizeLabel(product);
  return (
    <>
      {/* ============================================================ */}
      {/* GALLERY */}
      {/* ============================================================ */}
      <div ref={galleryRef}>
        <ProductGallery
          key={selectedColor || "all"}
          images={visibleImages}
          productName={product.name}
          selectedColor={selectedColor}
        />
      </div>

      {/* ============================================================ */}
      {/* INFO */}
      {/* ============================================================ */}
      <div ref={infoRef} className="space-y-6">
        {/* Category + Name + SKU */}
        <div>
          {product.categories?.name && (
            <span
              className="block mb-2 text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--ink2)" }}
            >
              {product.categories.name}
            </span>
          )}

          <h1
            className="text-3xl md:text-5xl uppercase leading-tight mb-3"
            style={{
              fontWeight: 800,
              fontStretch: "125%",
              letterSpacing: "-0.035em",
              color: "var(--ink)",
            }}
          >
            {product.name}
          </h1>

          {product.short_description && (
            <p
              className="mt-3 leading-relaxed text-base"
              style={{ color: "var(--ink2)" }}
            >
              {product.short_description}
            </p>
          )}

          {product.sku && (
            <p
              className="text-xs mt-3 font-mono tracking-wider uppercase"
              style={{ color: "var(--ink2)" }}
            >
              SKU: {product.sku}
            </p>
          )}
        </div>

        {/* Variant Selector (Price, Colors, Sizes, Add to Cart) */}
        <ProductVariantSelector
          product={product}
          colors={colors}
          sizes={sizes}
          variants={variants}
          selectedColor={selectedColor}
          onColorChange={setSelectedColor}
          sizeLabel={sizeLabel}
        />

        {/* Full Description */}
        {product.description && (
          <div
            className="pt-6"
            style={{ borderTop: "1px solid var(--line)" }}
          >
            <h2
              className="text-xs uppercase tracking-widest mb-3 font-bold"
              style={{ color: "var(--ink)" }}
            >
              Description & Craft
            </h2>
            <p
              className="text-sm whitespace-pre-line leading-relaxed"
              style={{ color: "var(--ink2)" }}
            >
              {product.description}
            </p>
          </div>
        )}

        {/* Trust Badges */}
        <div
          className="pt-6 space-y-3"
          style={{ borderTop: "1px solid var(--line)" }}
        >
          <TrustRow text="Handmade in Dhaka workshop" />
          <TrustRow text="Cash on Delivery available nationwide" />
          <TrustRow text="Lifetime repair & craftsmanship guarantee" />
          <TrustRow text="30-day hassle-free returns & exchanges" />
        </div>
      </div>
    </>
  );
}

/* ============================================================ */
/* Trust Row                                                     */
/* ============================================================ */
function TrustRow({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 text-sm" style={{ color: "var(--ink2)" }}>
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ background: "var(--green)" }}
      />
      <span>{text}</span>
    </div>
  );
}
