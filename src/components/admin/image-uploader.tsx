"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload, X, Star, Loader2, ImageIcon } from "lucide-react";
import { uploadProductImage } from "@/actions/admin";
import { toast } from "sonner";

type UploadedImage = {
  id?: string;
  image_url: string;
  is_primary: boolean;
  sort_order: number;
  color_name?: string | null;
};

export default function ImageUploader({
  images,
  setImages,
  productId = "temp",
  availableColors = [],
}: {
  images: UploadedImage[];
  setImages: (imgs: UploadedImage[]) => void;
  productId?: string;
  availableColors?: string[];
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadColor, setUploadColor] = useState<string>("");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles: File[] = [];
    for (const file of Array.from(files)) {
      const allowed = ["image/jpeg", "image/png", "image/webp"];
      if (!allowed.includes(file.type)) {
        toast.error(`${file.name}: Only JPG, PNG, WEBP allowed`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name}: Must be under 5MB`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) {
      e.target.value = "";
      return;
    }

    setUploading(true);

    for (const file of validFiles) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("productId", productId);

      const result = await uploadProductImage(formData);
      if (result.success && result.url) {
        setImages([
          ...images,
          {
            image_url: result.url,
            is_primary: images.length === 0,
            sort_order: images.length,
            color_name: uploadColor || null,
          },
        ]);
      } else {
        toast.error(result.error || `Failed to upload ${file.name}`);
      }
    }

    e.target.value = "";
    setUploading(false);
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const setPrimary = (index: number) => {
    setImages(images.map((img, i) => ({ ...img, is_primary: i === index })));
  };

  const updateImageColor = (index: number, color: string) => {
    setImages(
      images.map((img, i) =>
        i === index ? { ...img, color_name: color || null } : img,
      ),
    );
  };

  return (
    <div className="space-y-4">
      {/* UPLOAD CONTROLS */}
      {availableColors.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, font: "400 11px Archivo,sans-serif" }}>
            <span style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.2em", color: "var(--ink2)" }}>
              Tag new uploads as:
            </span>
            <select
              value={uploadColor}
              onChange={(e) => setUploadColor(e.target.value)}
              style={{
                background: "var(--bg2)",
                border: "1px solid var(--line)",
                color: "var(--ink)",
                borderRadius: 8,
                padding: "5px 10px",
                font: "400 11px Archivo,sans-serif",
                outline: "none",
                cursor: "pointer",
              }}
            >
              <option value="">All colors (default)</option>
              {availableColors.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {/* IMAGE GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {images.map((img, i) => (
          <div
            key={img.id || i}
            style={{
              position: "relative",
              borderRadius: 12,
              overflow: "hidden",
              border: "1px solid var(--line)",
              background: "var(--bg2)",
            }}
            className="group"
          >
            {/* Image */}
            <div className="relative aspect-square">
              <Image
                src={img.image_url}
                alt=""
                fill
                sizes="150px"
                className="object-cover"
              />
            </div>

            {/* Primary badge */}
            {img.is_primary && (
              <span
                style={{
                  position: "absolute",
                  top: 8,
                  left: 8,
                  zIndex: 10,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  background: "var(--bg)",
                  border: "1px solid var(--line)",
                  color: "var(--ink)",
                  font: "600 10px Archivo,sans-serif",
                  padding: "2px 8px",
                  borderRadius: 999,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                <Star style={{ width: 10, height: 10 }} className="fill-current" />
                PRIMARY
              </span>
            )}

            {/* Color tag badge */}
            {img.color_name && (
              <span
                style={{
                  position: "absolute",
                  top: 8,
                  right: 8,
                  zIndex: 10,
                  font: "600 10px Archivo,sans-serif",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  padding: "2px 8px",
                  borderRadius: 999,
                  background: "rgba(13,43,32,0.08)",
                  color: "var(--ink2)",
                  border: "1px solid var(--line)",
                }}
                className="group-hover:opacity-0 transition-opacity duration-300"
              >
                {img.color_name}
              </span>
            )}

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setPrimary(i)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: "var(--bg)",
                  border: "1px solid var(--line)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
                title="Set as primary"
                aria-label="Set as primary"
                className="hover:scale-110 transition-transform"
              >
                <Star style={{ width: 15, height: 15, color: "var(--ink2)" }} />
              </button>
              <button
                type="button"
                onClick={() => removeImage(i)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: "var(--bg)",
                  border: "1px solid rgba(192,57,43,0.30)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
                title="Remove"
                aria-label="Remove image"
                className="hover:scale-110 transition-transform"
              >
                <X style={{ width: 15, height: 15, color: "#C0392B" }} />
              </button>
            </div>

            {/* Color tag dropdown */}
            {availableColors.length > 0 && (
              <select
                value={img.color_name || ""}
                onChange={(e) => updateImageColor(i, e.target.value)}
                style={{
                  width: "100%",
                  font: "400 10px Archivo,sans-serif",
                  padding: "6px 8px",
                  borderTop: "1px solid var(--line)",
                  background: "var(--bg2)",
                  color: "var(--ink2)",
                  cursor: "pointer",
                  outline: "none",
                }}
                title="Tag this image to a color"
              >
                <option value="">All colors</option>
                {availableColors.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}

        {/* Upload button */}
        <label
          style={{
            border: "2px dashed var(--line)",
            borderRadius: 12,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            cursor: uploading ? "not-allowed" : "pointer",
          }}
          className="aspect-square hover:opacity-70 transition-opacity group"
        >
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
            form=""
          />
          {uploading ? (
            <>
              <Loader2 style={{ width: 20, height: 20, color: "var(--ink2)", marginBottom: 6 }} className="animate-spin" />
              <span style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.2em", color: "var(--ink2)" }}>
                Uploading...
              </span>
            </>
          ) : (
            <>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: "var(--bg2)",
                  border: "1px solid var(--line)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 8,
                }}
                className="transition-transform group-hover:scale-110"
              >
                <Upload style={{ width: 16, height: 16, color: "var(--ink2)" }} />
              </div>
              <span style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.2em", color: "var(--ink2)" }}>
                Add Image
              </span>
            </>
          )}
        </label>
      </div>

      {/* HELP TEXT */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 8,
          font: "400 11px Archivo,sans-serif",
          color: "var(--ink2)",
          background: "var(--bg2)",
          border: "1px solid var(--line)",
          borderRadius: 10,
          padding: "10px 12px",
        }}
      >
        <ImageIcon style={{ width: 14, height: 14, flexShrink: 0, marginTop: 1, color: "var(--ink2)" }} />
        <p style={{ lineHeight: 1.5, margin: 0 }}>
          <span style={{ color: "var(--ink)" }}>JPG, PNG, or WEBP</span> · Max 5MB
          each · Tag an image to a color to show it only when that color is
          selected on the storefront.
        </p>
      </div>
    </div>
  );
}
