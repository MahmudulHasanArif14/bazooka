"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  createCategory,
  updateCategory,
  uploadCategoryImage,
} from "@/actions/categories";
import { toast } from "sonner";
import Image from "next/image";
import { Upload, X, Save, Loader2, FolderTree } from "lucide-react";

const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Only lowercase letters, numbers, and hyphens"),
  description: z.string().optional(),
  sort_order: z.coerce.number().default(0),
  is_active: z.boolean().default(true),
});

type CategoryFormInput = z.input<typeof categorySchema>;
type CategoryFormValues = z.output<typeof categorySchema>;

type Props = {
  initialData?: {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    image_url?: string | null;
    sort_order?: number | null;
    is_active?: boolean | null;
  };
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "var(--bg2)",
  border: "1px solid var(--line)",
  color: "var(--ink)",
  borderRadius: 10,
  padding: "10px 16px",
  font: "400 13px Archivo,sans-serif",
  outline: "none",
};

const labelStyle: React.CSSProperties = {
  font: "600 10px Archivo,sans-serif",
  textTransform: "uppercase",
  letterSpacing: "0.25em",
  color: "var(--ink2)",
  marginBottom: 8,
  display: "block",
};

export default function CategoryForm({ initialData }: Props) {
  const router = useRouter();
  const [imageUrl, setImageUrl] = useState<string>(
    initialData?.image_url || "",
  );
  const [uploading, setUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CategoryFormInput, unknown, CategoryFormValues>({
    resolver: zodResolver(categorySchema) as any,
    defaultValues: {
      name: initialData?.name || "",
      slug: initialData?.slug || "",
      description: initialData?.description || "",
      sort_order: initialData?.sort_order || 0,
      is_active: initialData?.is_active ?? true,
    },
  });

  const name = watch("name");
  const handleNameBlur = () => {
    if (!initialData && name) {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setValue("slug", slug);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast.error("Only JPG, PNG, WEBP allowed");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const result = await uploadCategoryImage(formData);
    setUploading(false);

    if (result.success && result.url) {
      setImageUrl(result.url);
      toast.success("Image uploaded");
    } else {
      toast.error(result.error || "Upload failed");
    }

    e.target.value = "";
  };

  const onSubmit = async (data: CategoryFormValues) => {
    setIsSubmitting(true);
    const payload = { ...data, image_url: imageUrl };

    const result = initialData
      ? await updateCategory(initialData.id, payload)
      : await createCategory(payload);

    setIsSubmitting(false);

    if (result.success) {
      toast.success(initialData ? "Category updated!" : "Category created!");
      router.push("/admin/categories");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to save");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      {/* DETAILS CARD */}
      <div
        style={{
          background: "var(--bg)",
          border: "1px solid var(--line)",
          borderRadius: 18,
          padding: "24px 28px",
        }}
        className="space-y-6"
      >
        {/* Section header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            paddingBottom: 16,
            borderBottom: "1px solid var(--line)",
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              flexShrink: 0,
              borderRadius: 10,
              background: "var(--bg2)",
              border: "1px solid var(--line)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FolderTree style={{ width: 16, height: 16, color: "var(--ink2)" }} />
          </div>
          <h2 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>
            Category Details
          </h2>
        </div>

        {/* Name */}
        <div>
          <label style={labelStyle}>
            Category Name <span style={{ color: "#C0392B" }}>*</span>
          </label>
          <input
            {...register("name")}
            onBlur={handleNameBlur}
            style={inputStyle}
            placeholder="Bags"
          />
          {errors.name && (
            <p style={{ font: "400 12px Archivo,sans-serif", color: "#C0392B", marginTop: 6 }}>
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Slug */}
        <div>
          <label style={labelStyle}>Slug (URL)</label>
          <input
            {...register("slug")}
            style={{ ...inputStyle, fontFamily: "'Courier New',monospace" }}
            placeholder="bags"
          />
          {errors.slug && (
            <p style={{ font: "400 12px Archivo,sans-serif", color: "#C0392B", marginTop: 6 }}>
              {errors.slug.message}
            </p>
          )}
          <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
            Will appear as{" "}
            <span style={{ fontFamily: "'Courier New',monospace", color: "var(--ink)" }}>
              /category/your-slug
            </span>
          </p>
        </div>

        {/* Description */}
        <div>
          <label style={labelStyle}>Description</label>
          <textarea
            {...register("description")}
            rows={3}
            style={{ ...inputStyle, resize: "none" }}
            placeholder="Premium bags and totes for everyday use"
          />
        </div>

        {/* Image */}
        <div>
          <label style={labelStyle}>Image</label>

          {imageUrl ? (
            <div
              style={{
                position: "relative",
                width: 128,
                height: 128,
                borderRadius: 12,
                overflow: "hidden",
                border: "1px solid var(--line)",
              }}
              className="group"
            >
              <Image
                src={imageUrl}
                alt="Category"
                fill
                sizes="128px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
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
                  title="Remove image"
                >
                  <X style={{ width: 16, height: 16, color: "#C0392B" }} />
                </button>
              </div>
            </div>
          ) : (
            <label
              style={{
                width: 128,
                height: 128,
                border: "2px dashed var(--line)",
                borderRadius: 12,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                cursor: uploading ? "not-allowed" : "pointer",
              }}
              className="hover:opacity-70 transition-opacity"
            >
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                disabled={uploading}
                className="hidden"
              />
              {uploading ? (
                <Loader2 style={{ width: 20, height: 20, color: "var(--ink2)" }} className="animate-spin" />
              ) : (
                <>
                  <Upload style={{ width: 20, height: 20, color: "var(--ink2)", marginBottom: 6 }} />
                  <span style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.2em", color: "var(--ink2)" }}>
                    Upload
                  </span>
                </>
              )}
            </label>
          )}
          <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 8 }}>
            JPG, PNG, or WEBP. Max 5MB.
          </p>
        </div>

        {/* Sort order + Active */}
        <div
          style={{ paddingTop: 16, borderTop: "1px solid var(--line)" }}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          <div>
            <label style={labelStyle}>Sort Order</label>
            <input
              type="number"
              {...register("sort_order")}
              style={inputStyle}
              className="tabular-nums"
            />
            <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
              Lower numbers appear first
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", paddingTop: 24 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
              <input
                type="checkbox"
                {...register("is_active")}
                className="w-4 h-4 rounded"
              />
              <div>
                <p style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>Active</p>
                <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 2 }}>
                  Visible on the storefront
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* SUBMIT */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "var(--ink)",
            color: "var(--bg)",
            font: "600 11px Archivo,sans-serif",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            padding: "0 20px",
            height: 44,
            borderRadius: 999,
            border: "none",
            cursor: isSubmitting ? "not-allowed" : "pointer",
            opacity: isSubmitting ? 0.5 : 1,
          }}
        >
          {isSubmitting ? (
            <>
              <Loader2 style={{ width: 14, height: 14 }} className="animate-spin" />
              SAVING...
            </>
          ) : (
            <>
              <Save style={{ width: 14, height: 14 }} />
              {initialData ? "UPDATE CATEGORY" : "CREATE CATEGORY"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => router.push("/admin/categories")}
          disabled={isSubmitting}
          style={{
            font: "600 11px Archivo,sans-serif",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            padding: "0 20px",
            height: 44,
            borderRadius: 999,
            background: "transparent",
            border: "1px solid var(--line)",
            color: "var(--ink2)",
            cursor: isSubmitting ? "not-allowed" : "pointer",
            opacity: isSubmitting ? 0.5 : 1,
          }}
        >
          CANCEL
        </button>
      </div>
    </form>
  );
}
