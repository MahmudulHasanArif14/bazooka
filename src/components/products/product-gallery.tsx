"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ZoomIn, X } from "lucide-react";

type GalleryImage = {
  id: string;
  image_url: string;
  alt_text: string | null;
  is_primary: boolean;
  sort_order: number;
  color_name: string | null;
};

export default function ProductGallery({
  images,
  productName,
  selectedColor,
}: {
  images: GalleryImage[];
  productName: string;
  selectedColor?: string | null;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [transformOrigin, setTransformOrigin] = useState("center center");
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset when images change (color switch)
  useEffect(() => {
    setActiveIndex(0);
    setIsZoomed(false);
    setLightboxOpen(false);
    setTransformOrigin("center center");
  }, [images]);

  // ESC closes lightbox + exits zoom
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
        setIsZoomed(false);
        setTransformOrigin("center center");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Lock body scroll while lightbox open
  useEffect(() => {
    if (lightboxOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxOpen]);

  // Pan the image while zoomed by updating transform-origin on mouse move
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const clampedX = Math.max(0, Math.min(100, x));
    const clampedY = Math.max(0, Math.min(100, y));
    setTransformOrigin(`${clampedX}% ${clampedY}%`);
  };

  const handleMouseLeave = () => {
    if (isZoomed) {
      setTransformOrigin("center center");
    }
  };

  if (images.length === 0) {
    return (
      <div
        className="relative aspect-[4/5] rounded-2xl flex items-center justify-center"
        style={{
          border: "1px solid var(--line)",
          background: "var(--card)",
        }}
      >
        <span style={{ color: "var(--ink2)", fontSize: 14 }}>No image available</span>
      </div>
    );
  }

  const safeIndex = Math.min(activeIndex, images.length - 1);
  const activeImage = images[safeIndex];

  const goNext = () => {
    setActiveIndex((i) => (i + 1) % images.length);
    setIsZoomed(false);
    setTransformOrigin("center center");
  };
  const goPrev = () => {
    setActiveIndex((i) => (i - 1 + images.length) % images.length);
    setIsZoomed(false);
    setTransformOrigin("center center");
  };
  const selectImage = (i: number) => {
    setActiveIndex(i);
    setIsZoomed(false);
    setTransformOrigin("center center");
  };

  return (
    <>
      <div className="space-y-4">
        {/* MAIN IMAGE */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="relative w-full aspect-[4/5] rounded-[22px] overflow-hidden group"
          style={{
            border: "1px solid var(--line)",
            background: "var(--card)",
          }}
        >
          <Image
            key={activeImage.id}
            src={activeImage.image_url}
            alt={activeImage.alt_text || productName}
            fill
            sizes="(max-width: 768px) 100vw, 60vw"
            className={`object-cover transition-transform duration-300 ease-out ${
              isZoomed ? "scale-[2.2] cursor-zoom-out" : "cursor-zoom-in"
            }`}
            style={{ transformOrigin }}
            priority={safeIndex === 0}
            onClick={() => {
              setIsZoomed(!isZoomed);
              if (isZoomed) setTransformOrigin("center center");
            }}
            draggable={false}
          />

          {/* Prev / Next arrows */}
          {images.length > 1 && !isZoomed && (
            <>
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-md z-10 cursor-pointer"
                style={{
                  background: "var(--glass)",
                  color: "var(--ink)",
                  border: "1px solid var(--line)",
                }}
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-md z-10 cursor-pointer"
                style={{
                  background: "var(--glass)",
                  color: "var(--ink)",
                  border: "1px solid var(--line)",
                }}
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Image counter */}
          {images.length > 1 && !isZoomed && (
            <div
              className="absolute bottom-3 right-3 text-xs px-2.5 py-1 rounded-full tabular-nums z-10 font-semibold"
              style={{
                background: "var(--glass)",
                color: "var(--ink)",
                border: "1px solid var(--line)",
              }}
            >
              {safeIndex + 1} / {images.length}
            </div>
          )}

          {/* Full-screen zoom button */}
          {!isZoomed && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxOpen(true);
              }}
              className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-md z-10 cursor-pointer"
              style={{
                background: "var(--glass)",
                color: "var(--ink)",
                border: "1px solid var(--line)",
              }}
              aria-label="Open full-size image"
              title="View full-size"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          )}

          {/* Selected color badge */}
          {selectedColor && !isZoomed && (
            <div
              className="absolute top-3 left-3 text-xs uppercase tracking-wider px-3 py-1 rounded-full z-10 font-bold"
              style={{
                background: "var(--glass)",
                color: "var(--ink)",
                border: "1px solid var(--line)",
              }}
            >
              {selectedColor}
            </div>
          )}
        </div>

        {/* THUMBNAILS */}
        {images.length > 1 && (
          <div className="grid grid-cols-4 gap-3">
            {images.map((img, i) => (
              <button
                key={img.id}
                type="button"
                onClick={() => selectImage(i)}
                className="relative aspect-square rounded-xl overflow-hidden transition-all duration-200 cursor-pointer"
                style={{
                  border: `2px solid ${
                    safeIndex === i ? "var(--ink)" : "var(--line)"
                  }`,
                  background: "var(--card)",
                }}
                aria-label={`View image ${i + 1}`}
              >
                <Image
                  src={img.image_url}
                  alt={img.alt_text || `${productName} thumbnail ${i + 1}`}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* LIGHTBOX */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          style={{ background: "var(--scrim)", backdropFilter: "blur(8px)" }}
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full flex items-center justify-center transition-transform hover:scale-110 z-20 cursor-pointer"
            style={{
              background: "var(--card)",
              color: "var(--ink)",
              border: "1px solid var(--line)",
            }}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full flex items-center justify-center z-20 cursor-pointer"
                style={{
                  background: "var(--card)",
                  color: "var(--ink)",
                  border: "1px solid var(--line)",
                }}
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full flex items-center justify-center z-20 cursor-pointer"
                style={{
                  background: "var(--card)",
                  color: "var(--ink)",
                  border: "1px solid var(--line)",
                }}
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div
            className="relative w-full h-full max-w-[85vw] max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              key={activeImage.id}
              src={activeImage.image_url}
              alt={activeImage.alt_text || productName}
              fill
              sizes="85vw"
              className="object-contain select-none"
              priority
              draggable={false}
            />
          </div>

          {images.length > 1 && (
            <div
              className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs px-4 py-2 rounded-full tabular-nums z-20 font-semibold"
              style={{
                background: "var(--card)",
                color: "var(--ink)",
                border: "1px solid var(--line)",
              }}
            >
              {safeIndex + 1} of {images.length}
            </div>
          )}
        </div>
      )}
    </>
  );
}
