"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createProduct, updateProduct } from "@/actions/admin";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  AlertTriangle,
  Package,
  DollarSign,
  ImageIcon,
  Layers,
  Save,
  Loader2,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import ImageUploader from "./image-uploader";

const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  category_id: z.string().uuid(),
  gender: z.enum(["men", "women", "unisex", "none"]).default("unisex"),
  short_description: z.string().default(""),
  description: z.string().default(""),
  brand: z.string().default(""),
  sku: z.string().min(2),
  base_price: z.coerce.number().positive(),
  compare_at_price: z.coerce.number().optional().nullable(),
  cost_price: z.coerce.number().optional().nullable(),
  featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

type ProductFormInput = z.input<typeof productSchema>;
type ProductFormValues = z.output<typeof productSchema>;

type Variant = {
  id?: string;
  sku: string;
  color_name: string;
  color_hex: string;
  size_name: string;
  price: number | null;
  stock_quantity: number;
};

type ImageInput = {
  id?: string;
  image_url: string;
  is_primary: boolean;
  sort_order: number;
  color_name?: string | null;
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

const smallLabelStyle: React.CSSProperties = {
  font: "600 10px Archivo,sans-serif",
  textTransform: "uppercase",
  letterSpacing: "0.2em",
  color: "var(--ink2)",
  marginBottom: 6,
  display: "block",
};

export default function ProductForm({
  categories,
  initialData,
}: {
  categories: { id: string; name: string }[];
  initialData?: any;
}) {
  const router = useRouter();
  const isEdit = !!initialData;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [images, setImages] = useState<ImageInput[]>(
    initialData?.product_images?.map((img: any, i: number) => ({
      id: img.id,
      image_url: img.image_url,
      is_primary: img.is_primary,
      sort_order: img.sort_order ?? i,
      color_name: img.color_name || null,
    })) || [],
  );

  const [variants, setVariants] = useState<Variant[]>(
    initialData?.product_variants?.map((v: any) => ({
      id: v.id,
      sku: v.sku || "",
      color_name: v.color_name || "",
      color_hex: v.color_hex || "#000000",
      size_name: v.size_name || "",
      price: v.price ?? null,
      stock_quantity: v.stock_quantity || 0,
    })) || [
      {
        sku: "",
        color_name: "",
        color_hex: "#000000",
        size_name: "",
        price: null,
        stock_quantity: 0,
      },
    ],
  );

  const [bulkColors, setBulkColors] = useState<{ name: string; hex: string }[]>(
    [{ name: "", hex: "#000000" }],
  );
  const [bulkModels, setBulkModels] = useState<string[]>([]);
  const [bulkStock, setBulkStock] = useState(10);
  const [bulkPriceOverride, setBulkPriceOverride] = useState<number | "">("");
  const [modelInput, setModelInput] = useState("");
  const [showBulkGenerator, setShowBulkGenerator] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      slug: initialData?.slug ?? "",
      category_id: initialData?.category_id ?? "",
      gender: initialData?.gender ?? "unisex",
      short_description: initialData?.short_description ?? "",
      description: initialData?.description ?? "",
      brand: initialData?.brand ?? "",
      sku: initialData?.sku ?? "",
      base_price: initialData?.base_price ?? 0,
      compare_at_price: initialData?.compare_at_price ?? null,
      cost_price: initialData?.cost_price ?? null,
      featured: initialData?.featured ?? false,
      is_active: initialData?.is_active ?? true,
    },
  });

  const generateVariants = () => {
    const validColors = bulkColors.filter((c) => c.name.trim());
    const validModels = bulkModels.filter((m) => m.trim());

    if (validColors.length === 0) return toast.error("Add at least one color");
    if (validModels.length === 0) return toast.error("Add at least one model");

    const baseSku = (watch("sku") || "PROD").trim().toUpperCase();
    const newVariants: Variant[] = [];
    const skipped: string[] = [];

    const existingKeys = new Set(
      variants.map(
        (v) =>
          `${(v.color_name || "").trim().toLowerCase()}|${(v.size_name || "").trim().toLowerCase()}`,
      ),
    );

    const existingSkus = new Set(
      variants.map((v) => v.sku.trim().toUpperCase()).filter(Boolean),
    );

    for (const color of validColors) {
      const colorCode = color.name
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .toUpperCase();

      for (const model of validModels) {
        const modelCode = model.trim().replace(/\s+/g, "").toUpperCase().slice(0, 10);
        const key = `${color.name.trim().toLowerCase()}|${model.trim().toLowerCase()}`;

        if (existingKeys.has(key)) {
          skipped.push(`${color.name} / ${model}`);
          continue;
        }

        let sku = `${baseSku}-${colorCode}-${modelCode}`;
        let counter = 1;
        while (existingSkus.has(sku)) {
          sku = `${baseSku}-${colorCode}-${modelCode}-${counter}`;
          counter++;
        }
        existingSkus.add(sku);
        existingKeys.add(key);

        newVariants.push({
          sku,
          color_name: color.name.trim(),
          color_hex: color.hex,
          size_name: model.trim(),
          price:
            bulkPriceOverride !== "" && bulkPriceOverride > 0
              ? Number(bulkPriceOverride)
              : null,
          stock_quantity: bulkStock,
        });
      }
    }

    if (newVariants.length === 0) {
      return toast.info(
        skipped.length > 0
          ? `All ${skipped.length} combinations already exist`
          : "No variants to add",
      );
    }

    setVariants((prev) => {
      const cleaned = prev.filter(
        (v) => v.sku.trim() || v.color_name.trim() || v.size_name.trim() || v.id,
      );
      return [...cleaned, ...newVariants];
    });

    setShowBulkGenerator(false);
    setBulkColors([{ name: "", hex: "#000000" }]);
    setBulkModels([]);
    setModelInput("");

    if (skipped.length > 0) {
      toast.success(`Added ${newVariants.length} new variants · Skipped ${skipped.length} duplicates`);
    } else {
      toast.success(`Added ${newVariants.length} variants (${validColors.length} colors × ${validModels.length} models)`);
    }
  };

  const addPhoneModels = () => {
    const common = [
      "iPhone 16 Pro Max", "iPhone 16 Pro", "iPhone 16",
      "iPhone 15 Pro Max", "iPhone 15",
      "iPhone 14 Pro Max", "iPhone 14",
      "iPhone 13 Pro Max", "iPhone 13",
      "iPhone 12 Pro Max", "iPhone 12 Pro", "iPhone 12",
      "S24 Ultra",
    ];
    setBulkModels(Array.from(new Set([...bulkModels, ...common])));
  };

  const addVariant = () => {
    setVariants([...variants, { sku: "", color_name: "", color_hex: "#000000", size_name: "", price: null, stock_quantity: 0 }]);
  };

  const removeVariant = (i: number) => {
    setVariants(variants.filter((_, idx) => idx !== i));
  };

  const updateVariant = (i: number, field: keyof Variant, value: any) => {
    setVariants(variants.map((v, idx) => (idx === i ? { ...v, [field]: value } : v)));
  };

  const onSubmit = async (data: ProductFormValues) => {
    if (images.length === 0) return toast.error("Add at least one image");
    if (variants.length === 0) return toast.error("Add at least one variant");

    const missingSku = variants.find((v) => !v.sku || !v.sku.trim());
    if (missingSku) return toast.error("Every variant must have a SKU");

    const skuSet = new Set<string>();
    for (const v of variants) {
      if (skuSet.has(v.sku.trim())) return toast.error(`Duplicate SKU: ${v.sku}`);
      skuSet.add(v.sku.trim());
    }

    setIsSubmitting(true);

    const payload = {
      ...data,
      compare_at_price: data.compare_at_price || null,
      cost_price: data.cost_price || null,
      images: images.map((img, i) => ({
        id: img.id,
        image_url: img.image_url,
        is_primary: img.is_primary,
        sort_order: i,
        color_name: img.color_name || null,
      })),
      variants: variants.map((v) => ({
        id: v.id,
        sku: v.sku.trim(),
        color_name: v.color_name || null,
        color_hex: v.color_hex || null,
        size_name: v.size_name || null,
        price: v.price || null,
        stock_quantity: v.stock_quantity,
      })),
    };

    const result = isEdit
      ? await updateProduct(initialData.id, payload)
      : await createProduct(payload as any);

    setIsSubmitting(false);

    if (result.success) {
      toast.success(isEdit ? "Product updated!" : "Product created!");
      router.push("/admin/products");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to save product");
    }
  };

  const nameValue = watch("name");
  const slugValue = watch("slug");

  const handleNameBlur = () => {
    if (!isEdit && nameValue && !slugValue) {
      setValue("slug", nameValue.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    }
  };

  const currentVariantColors = Array.from(
    new Set(variants.map((v) => v.color_name).filter(Boolean)),
  ) as string[];

  const bulkCombinations = bulkColors.filter((c) => c.name).length * bulkModels.length;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* BASIC INFO */}
      <SectionCard icon={Package} title="Basic Information" subtitle="Product name, category, and description">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label style={labelStyle}>
              Product Name <span style={{ color: "#C0392B" }}>*</span>
            </label>
            <input
              {...register("name")}
              onBlur={handleNameBlur}
              style={inputStyle}
              placeholder="Desert Ruimeibi Case | Anti-Fall MagSafe Leather Case"
            />
            {errors.name && (
              <p style={{ font: "400 12px Archivo,sans-serif", color: "#C0392B", marginTop: 6 }}>
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label style={labelStyle}>Slug</label>
            <input
              {...register("slug")}
              style={{ ...inputStyle, fontFamily: "'Courier New',monospace" }}
              placeholder="desert-ruimeibi-case"
            />
            {slugValue && (
              <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
                URL:{" "}
                <span style={{ fontFamily: "'Courier New',monospace" }}>/products/{slugValue}</span>
              </p>
            )}
          </div>

          <div>
            <label style={labelStyle}>
              Category <span style={{ color: "#C0392B" }}>*</span>
            </label>
            <select
              {...register("category_id")}
              style={{ ...inputStyle, cursor: "pointer" }}
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Gender</label>
            <select {...register("gender")} style={{ ...inputStyle, cursor: "pointer" }}>
              <option value="unisex">Unisex</option>
              <option value="men">Men only</option>
              <option value="women">Women only</option>
              <option value="none">Standalone (not in Men or Women)</option>
            </select>
            <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
              {watch("gender") === "none"
                ? "Visible on /products, search, and direct links only — hidden from /men and /women."
                : watch("gender") === "unisex"
                  ? "Visible on both /men and /women."
                  : `Visible on /${watch("gender")} only.`}
            </p>
            {watch("gender") === "none" && (
              <div
                style={{
                  marginTop: 8,
                  background: "rgba(242,194,50,0.06)",
                  border: "1px solid rgba(242,194,50,0.20)",
                  borderRadius: 10,
                  padding: "10px 12px",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                }}
              >
                <AlertTriangle style={{ width: 14, height: 14, color: "#B8911A", marginTop: 1, flexShrink: 0 }} />
                <p style={{ font: "400 11px Archivo,sans-serif", color: "#B8911A", margin: 0 }}>
                  This product won't appear on the Men or Women collection pages.
                </p>
              </div>
            )}
          </div>

          <div>
            <label style={labelStyle}>Brand</label>
            <input {...register("brand")} style={inputStyle} placeholder="Ruimeibi" />
          </div>

          <div>
            <label style={labelStyle}>Product SKU (prefix for variants)</label>
            <input
              {...register("sku")}
              style={{ ...inputStyle, fontFamily: "'Courier New',monospace" }}
              placeholder="DRM"
            />
            <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
              Used as prefix for bulk-generated variant SKUs
            </p>
          </div>

          <div className="md:col-span-2">
            <label style={labelStyle}>Short Description</label>
            <input
              {...register("short_description")}
              style={inputStyle}
              placeholder="আইফোন কভার, মোবাইল না। প্রিমিয়াম লেদার কেস।"
            />
          </div>

          <div className="md:col-span-2">
            <label style={labelStyle}>Full Description</label>
            <textarea
              {...register("description")}
              rows={4}
              style={{ ...inputStyle, resize: "none" }}
              placeholder="Detailed description..."
            />
          </div>
        </div>
      </SectionCard>

      {/* PRICING */}
      <SectionCard icon={DollarSign} title="Pricing" subtitle="Default price used by all variants unless overridden">
        <div className="grid md:grid-cols-3 gap-5">
          <div>
            <label style={labelStyle}>
              Base Price (Tk) <span style={{ color: "#C0392B" }}>*</span>
            </label>
            <input
              type="number"
              step="0.01"
              {...register("base_price")}
              style={inputStyle}
              className="tabular-nums"
            />
            <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
              Variants use this price unless they specify their own
            </p>
          </div>

          <div>
            <label style={labelStyle}>Compare-at Price (Tk)</label>
            <input type="number" step="0.01" {...register("compare_at_price")} style={inputStyle} className="tabular-nums" />
          </div>

          <div>
            <label style={labelStyle}>Cost Price (Tk)</label>
            <input type="number" step="0.01" {...register("cost_price")} style={inputStyle} className="tabular-nums" />
          </div>
        </div>
      </SectionCard>

      {/* IMAGES */}
      <SectionCard icon={ImageIcon} title="Images" subtitle="First image is the primary thumbnail">
        <ImageUploader
          images={images}
          setImages={setImages}
          productId={initialData?.id || "temp"}
          availableColors={currentVariantColors}
        />
      </SectionCard>

      {/* VARIANTS */}
      <SectionCard icon={Layers} title="Variants" subtitle={`${variants.length} variant${variants.length !== 1 ? "s" : ""}`}>
        {/* BULK GENERATOR TOGGLE */}
        {!showBulkGenerator ? (
          <button
            type="button"
            onClick={() => setShowBulkGenerator(true)}
            style={{
              width: "100%",
              background: "var(--bg2)",
              border: "1px solid var(--line)",
              borderRadius: 12,
              padding: 16,
              display: "flex",
              alignItems: "center",
              gap: 12,
              cursor: "pointer",
            }}
            className="hover:opacity-80 transition group"
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: "var(--bg)",
                border: "1px solid var(--line)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              className="transition-transform group-hover:scale-110"
            >
              <Wand2 style={{ width: 20, height: 20, color: "var(--ink2)" }} />
            </div>
            <div style={{ flex: 1, textAlign: "left" }}>
              <p style={{ font: "600 13px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>Bulk Generate Variants</p>
              <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 2 }}>
                Add more variants — existing ones are kept
              </p>
            </div>
            <Plus style={{ width: 16, height: 16, color: "var(--ink2)" }} />
          </button>
        ) : (
          <div
            style={{
              background: "var(--bg2)",
              border: "1px solid var(--line)",
              borderRadius: 14,
              padding: 20,
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            {/* Generator header */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: "var(--bg)",
                    border: "1px solid var(--line)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Wand2 style={{ width: 20, height: 20, color: "var(--ink2)" }} />
                </div>
                <div>
                  <h3 style={{ font: "700 14px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>
                    Bulk Variant Generator
                  </h3>
                  <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 2 }}>
                    {bulkColors.filter((c) => c.name).length} colors × {bulkModels.length} models ={" "}
                    <span style={{ color: "var(--ink)", fontWeight: 700 }}>{bulkCombinations} combinations</span>
                  </p>
                  <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 2 }}>
                    New variants will be added to your existing {variants.length}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBulkGenerator(false)}
                style={{
                  padding: 6,
                  background: "transparent",
                  border: "1px solid var(--line)",
                  borderRadius: 8,
                  cursor: "pointer",
                  color: "var(--ink2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <X style={{ width: 14, height: 14 }} />
              </button>
            </div>

            {/* Colors */}
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={smallLabelStyle}>Colors ({bulkColors.length})</span>
                <button
                  type="button"
                  onClick={() => setBulkColors([...bulkColors, { name: "", hex: "#000000" }])}
                  style={{ font: "400 11px Archivo,sans-serif", color: "var(--green)", background: "none", border: "none", cursor: "pointer" }}
                >
                  + Add color
                </button>
              </div>
              <div className="space-y-2">
                {bulkColors.map((c, i) => (
                  <div key={i} style={{ display: "flex", gap: 8 }}>
                    <input
                      type="color"
                      value={c.hex}
                      onChange={(e) => {
                        const next = [...bulkColors];
                        next[i].hex = e.target.value;
                        setBulkColors(next);
                      }}
                      style={{ width: 40, height: 40, borderRadius: 10, cursor: "pointer", border: "1px solid var(--line)", background: "transparent", flexShrink: 0 }}
                    />
                    <input
                      value={c.name}
                      onChange={(e) => {
                        const next = [...bulkColors];
                        next[i].name = e.target.value;
                        setBulkColors(next);
                      }}
                      placeholder="Desert Titanium"
                      style={{ flex: 1, background: "var(--bg)", border: "1px solid var(--line)", color: "var(--ink)", borderRadius: 10, padding: "8px 12px", font: "400 13px Archivo,sans-serif", outline: "none" }}
                    />
                    {bulkColors.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setBulkColors(bulkColors.filter((_, idx) => idx !== i))}
                        style={{ padding: 8, background: "transparent", border: "none", cursor: "pointer", color: "var(--ink2)", borderRadius: 8 }}
                        className="hover:text-red-500 transition"
                      >
                        <Trash2 style={{ width: 14, height: 14 }} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Models */}
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={smallLabelStyle}>Models ({bulkModels.length})</span>
                <button
                  type="button"
                  onClick={addPhoneModels}
                  style={{ font: "400 11px Archivo,sans-serif", color: "var(--green)", background: "none", border: "none", cursor: "pointer" }}
                >
                  Quick add iPhone models
                </button>
              </div>

              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <input
                  value={modelInput}
                  onChange={(e) => setModelInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && modelInput.trim()) {
                      e.preventDefault();
                      if (!bulkModels.includes(modelInput.trim())) {
                        setBulkModels([...bulkModels, modelInput.trim()]);
                      }
                      setModelInput("");
                    }
                  }}
                  placeholder="Type model name and press Enter"
                  style={{ flex: 1, background: "var(--bg)", border: "1px solid var(--line)", color: "var(--ink)", borderRadius: 10, padding: "8px 12px", font: "400 13px Archivo,sans-serif", outline: "none" }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (modelInput.trim()) {
                      if (!bulkModels.includes(modelInput.trim())) {
                        setBulkModels([...bulkModels, modelInput.trim()]);
                      }
                      setModelInput("");
                    }
                  }}
                  style={{ padding: "8px 16px", background: "var(--bg)", border: "1px solid var(--line)", color: "var(--ink)", borderRadius: 10, font: "600 11px Archivo,sans-serif", cursor: "pointer" }}
                >
                  Add
                </button>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {bulkModels.map((m, i) => (
                  <div
                    key={i}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      background: "var(--bg)",
                      border: "1px solid var(--line)",
                      borderRadius: 8,
                      padding: "4px 10px",
                      font: "400 12px Archivo,sans-serif",
                      color: "var(--ink)",
                    }}
                  >
                    {m}
                    <button
                      type="button"
                      onClick={() => setBulkModels(bulkModels.filter((_, idx) => idx !== i))}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "var(--ink2)", display: "flex" }}
                    >
                      <X style={{ width: 12, height: 12 }} />
                    </button>
                  </div>
                ))}
                {bulkModels.length === 0 && (
                  <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", fontStyle: "italic" }}>
                    No models yet. Add individually or click "Quick add iPhone models" above.
                  </p>
                )}
              </div>
            </div>

            {/* Defaults */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label style={labelStyle}>Default Stock per Variant</label>
                <input
                  type="number"
                  value={bulkStock}
                  onChange={(e) => setBulkStock(Number(e.target.value))}
                  style={inputStyle}
                  className="tabular-nums"
                />
                <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
                  You can edit individual stock after generating
                </p>
              </div>
              <div>
                <label style={labelStyle}>Price Override (Tk) — optional</label>
                <input
                  type="number"
                  value={bulkPriceOverride}
                  onChange={(e) =>
                    setBulkPriceOverride(e.target.value ? Number(e.target.value) : "")
                  }
                  placeholder="Leave empty to use base price"
                  style={inputStyle}
                  className="tabular-nums"
                />
                <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 6 }}>
                  Leave empty to inherit the product's base price
                </p>
              </div>
            </div>

            {/* Generate button */}
            <button
              type="button"
              onClick={generateVariants}
              disabled={bulkColors.filter((c) => c.name).length === 0 || bulkModels.length === 0}
              style={{
                width: "100%",
                background: "var(--ink)",
                color: "var(--bg)",
                font: "700 11px Archivo,sans-serif",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                padding: "13px 0",
                borderRadius: 10,
                border: "none",
                cursor: (bulkColors.filter((c) => c.name).length === 0 || bulkModels.length === 0) ? "not-allowed" : "pointer",
                opacity: (bulkColors.filter((c) => c.name).length === 0 || bulkModels.length === 0) ? 0.4 : 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Sparkles style={{ width: 16, height: 16 }} />
              ADD {bulkCombinations} VARIANTS
            </button>
          </div>
        )}

        {/* VARIANT LIST */}
        <div style={{ marginTop: 24 }} className="space-y-3">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)" }}>
              {variants.length} variant{variants.length !== 1 ? "s" : ""} — click any cell to edit
            </p>
            <button
              type="button"
              onClick={addVariant}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                font: "400 12px Archivo,sans-serif",
                background: "var(--bg2)",
                border: "1px solid var(--line)",
                color: "var(--ink2)",
                padding: "6px 12px",
                borderRadius: 8,
                cursor: "pointer",
              }}
            >
              <Plus style={{ width: 13, height: 13 }} />
              Add Manually
            </button>
          </div>

          {isEdit && (!initialData?.product_variants || initialData.product_variants.length === 0) && (
            <div
              style={{
                background: "rgba(242,194,50,0.06)",
                border: "1px solid rgba(242,194,50,0.20)",
                borderRadius: 10,
                padding: "12px 14px",
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
              }}
            >
              <AlertTriangle style={{ width: 16, height: 16, color: "#B8911A", marginTop: 1, flexShrink: 0 }} />
              <div>
                <p style={{ font: "600 13px Archivo,sans-serif", color: "#B8911A", margin: 0 }}>
                  This product has no variants yet
                </p>
                <p style={{ font: "400 11px Archivo,sans-serif", color: "#B8911A", marginTop: 4 }}>
                  Use bulk generator above or add manually below
                </p>
              </div>
            </div>
          )}

          {variants.map((variant, i) => (
            <div
              key={variant.id || `new-${i}`}
              style={{ paddingBottom: 12, borderBottom: i < variants.length - 1 ? "1px solid var(--line)" : "none" }}
              className="grid grid-cols-12 gap-2 items-end"
            >
              <div className="col-span-6 sm:col-span-3">
                <label style={smallLabelStyle}>SKU <span style={{ color: "#C0392B" }}>*</span></label>
                <input
                  value={variant.sku}
                  onChange={(e) => updateVariant(i, "sku", e.target.value)}
                  placeholder="DRM-DT-IPHONE16"
                  style={{ ...inputStyle, padding: "7px 12px", fontFamily: "'Courier New',monospace", fontSize: 11 }}
                />
              </div>

              <div className="col-span-6 sm:col-span-2">
                <label style={smallLabelStyle}>Color</label>
                <input
                  value={variant.color_name}
                  onChange={(e) => updateVariant(i, "color_name", e.target.value)}
                  style={{ ...inputStyle, padding: "7px 12px", fontSize: 12 }}
                  placeholder="Desert Titanium"
                />
              </div>

              <div className="col-span-3 sm:col-span-1">
                <input
                  type="color"
                  value={variant.color_hex}
                  onChange={(e) => updateVariant(i, "color_hex", e.target.value)}
                  style={{ width: "100%", height: 36, borderRadius: 10, cursor: "pointer", border: "1px solid var(--line)", background: "transparent" }}
                />
              </div>

              <div className="col-span-3 sm:col-span-2">
                <label style={smallLabelStyle}>Model</label>
                <input
                  value={variant.size_name}
                  onChange={(e) => updateVariant(i, "size_name", e.target.value)}
                  style={{ ...inputStyle, padding: "7px 12px", fontSize: 12 }}
                  placeholder="iPhone 16 Pro Max"
                />
              </div>

              <div className="col-span-6 sm:col-span-2">
                <label style={smallLabelStyle}>Price (Tk)</label>
                <input
                  type="number"
                  value={variant.price || ""}
                  onChange={(e) =>
                    updateVariant(i, "price", e.target.value ? Number(e.target.value) : null)
                  }
                  style={{ ...inputStyle, padding: "7px 12px", fontSize: 12 }}
                  className="tabular-nums"
                  placeholder="Auto"
                />
              </div>

              <div className="col-span-6 sm:col-span-1">
                <label style={smallLabelStyle}>Stock</label>
                <input
                  type="number"
                  value={variant.stock_quantity}
                  onChange={(e) => updateVariant(i, "stock_quantity", Number(e.target.value))}
                  style={{ ...inputStyle, padding: "7px 12px", fontSize: 12 }}
                  className="tabular-nums"
                />
              </div>

              <div className="col-span-3 sm:col-span-1 flex items-end">
                <button
                  type="button"
                  onClick={() => removeVariant(i)}
                  style={{ padding: 8, borderRadius: 8, background: "transparent", border: "none", cursor: "pointer", color: "var(--ink2)" }}
                  className="hover:text-red-500 transition"
                >
                  <Trash2 style={{ width: 14, height: 14 }} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* FLAGS */}
      <SectionCard icon={Sparkles} title="Flags" subtitle="Control visibility across the store">
        <div className="space-y-3">
          <label style={{ display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer" }}>
            <input type="checkbox" {...register("featured")} className="w-4 h-4 mt-0.5 rounded" />
            <div>
              <p style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>Featured</p>
              <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 2 }}>
                Show on homepage Best Sellers
              </p>
            </div>
          </label>

          <label style={{ display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer" }}>
            <input type="checkbox" {...register("is_active")} className="w-4 h-4 mt-0.5 rounded" />
            <div>
              <p style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", margin: 0 }}>Active</p>
              <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 2 }}>
                Visible and purchasable by customers
              </p>
            </div>
          </label>
        </div>
      </SectionCard>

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
              {isEdit ? "UPDATING..." : "CREATING..."}
            </>
          ) : (
            <>
              <Save style={{ width: 14, height: 14 }} />
              {isEdit ? "UPDATE PRODUCT" : "CREATE PRODUCT"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => router.push("/admin/products")}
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

function SectionCard({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: any;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: "var(--bg)",
        border: "1px solid var(--line)",
        borderRadius: 18,
        padding: "24px 28px",
      }}
      className="space-y-5"
    >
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
          <Icon style={{ width: 16, height: 16, color: "var(--ink2)" }} />
        </div>
        <div style={{ minWidth: 0 }}>
          <h2 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: 0 }} className="truncate">
            {title}
          </h2>
          {subtitle && (
            <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", marginTop: 2 }} className="truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      <div>{children}</div>
    </div>
  );
}
