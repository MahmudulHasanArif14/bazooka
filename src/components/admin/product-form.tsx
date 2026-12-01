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

  // ⭐ Bulk generator state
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

  // ⭐ Bulk generate variants — APPENDS to existing, skips duplicates
  const generateVariants = () => {
    // Validate
    const validColors = bulkColors.filter((c) => c.name.trim());
    const validModels = bulkModels.filter((m) => m.trim());

    if (validColors.length === 0) {
      return toast.error("Add at least one color");
    }
    if (validModels.length === 0) {
      return toast.error("Add at least one model");
    }

    const baseSku = (watch("sku") || "PROD").trim().toUpperCase();
    const newVariants: Variant[] = [];
    const skipped: string[] = [];

    // Build a lookup of existing variants by "color|model" to skip duplicates
    const existingKeys = new Set(
      variants.map(
        (v) =>
          `${(v.color_name || "").trim().toLowerCase()}|${(v.size_name || "")
            .trim()
            .toLowerCase()}`,
      ),
    );

    // Build a lookup of existing SKUs to prevent collisions
    const existingSkus = new Set(
      variants.map((v) => v.sku.trim().toUpperCase()).filter(Boolean),
    );

    for (const color of validColors) {
      // Build color code from initials of each word
      const colorCode = color.name
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .toUpperCase();

      for (const model of validModels) {
        // Build model code from the model name
        const modelCode = model
          .trim()
          .replace(/\s+/g, "")
          .toUpperCase()
          .slice(0, 10);

        const key = `${color.name.trim().toLowerCase()}|${model
          .trim()
          .toLowerCase()}`;

        // ⭐ Skip if a variant with this color+model already exists
        if (existingKeys.has(key)) {
          skipped.push(`${color.name} / ${model}`);
          continue;
        }

        // Build the SKU and make it unique if needed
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

    // ⭐ Nothing new to add
    if (newVariants.length === 0) {
      return toast.info(
        skipped.length > 0
          ? `All ${skipped.length} combinations already exist`
          : "No variants to add",
      );
    }

    // ⭐ APPEND to existing variants, and clean out the empty placeholder row
    setVariants((prev) => {
      const cleaned = prev.filter(
        (v) =>
          v.sku.trim() || v.color_name.trim() || v.size_name.trim() || v.id,
      );
      return [...cleaned, ...newVariants];
    });

    setShowBulkGenerator(false);

    // ⭐ Clear the bulk inputs so the next batch starts fresh
    setBulkColors([{ name: "", hex: "#000000" }]);
    setBulkModels([]);
    setModelInput("");

    // ⭐ Report result
    if (skipped.length > 0) {
      toast.success(
        `Added ${newVariants.length} new variants · Skipped ${skipped.length} duplicates`,
      );
    } else {
      toast.success(
        `Added ${newVariants.length} variants (${validColors.length} colors × ${validModels.length} models)`,
      );
    }
  };

  // ⭐ Quick-add common phone models
  const addPhoneModels = () => {
    const common = [
      "iPhone 16 Pro Max",
      "iPhone 16 Pro",
      "iPhone 16",
      "iPhone 15 Pro Max",
      "iPhone 15",
      "iPhone 14 Pro Max",
      "iPhone 14",
      "iPhone 13 Pro Max",
      "iPhone 13",
      "iPhone 12 Pro Max",
      "iPhone 12 Pro",
      "iPhone 12",
      "S24 Ultra",
    ];
    // Merge with existing models, avoiding duplicates
    const merged = Array.from(new Set([...bulkModels, ...common]));
    setBulkModels(merged);
  };

  const addVariant = () => {
    setVariants([
      ...variants,
      {
        sku: "",
        color_name: "",
        color_hex: "#000000",
        size_name: "",
        price: null,
        stock_quantity: 0,
      },
    ]);
  };

  const removeVariant = (i: number) => {
    setVariants(variants.filter((_, idx) => idx !== i));
  };

  const updateVariant = (i: number, field: keyof Variant, value: any) => {
    setVariants(
      variants.map((v, idx) => (idx === i ? { ...v, [field]: value } : v)),
    );
  };

  const onSubmit = async (data: ProductFormValues) => {
    if (images.length === 0) return toast.error("Add at least one image");
    if (variants.length === 0) return toast.error("Add at least one variant");

    const missingSku = variants.find((v) => !v.sku || !v.sku.trim());
    if (missingSku) {
      return toast.error("Every variant must have a SKU");
    }

    const skuSet = new Set<string>();
    for (const v of variants) {
      if (skuSet.has(v.sku.trim())) {
        return toast.error(`Duplicate SKU: ${v.sku}`);
      }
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
      const newSlug = nameValue
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setValue("slug", newSlug);
    }
  };

  const inputClass =
    "w-full bg-white/5 border border-white/10 text-white placeholder-gray-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500/50 focus:bg-white/[0.07] transition";
  const labelClass =
    "block text-[10px] uppercase tracking-[0.25em] text-gray-500 mb-2";

  const currentVariantColors = Array.from(
    new Set(variants.map((v) => v.color_name).filter(Boolean)),
  ) as string[];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* ============================================================ */}
      {/* BASIC INFO */}
      {/* ============================================================ */}
      <SectionCard
        icon={Package}
        accent="cyan"
        title="Basic Information"
        subtitle="Product name, category, and description"
      >
        <div className="grid md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className={labelClass}>
              Product Name <span className="text-red-400">*</span>
            </label>
            <input
              {...register("name")}
              onBlur={handleNameBlur}
              className={inputClass}
              placeholder="Desert Ruimeibi Case | Anti-Fall MagSafe Leather Case"
            />
            {errors.name && (
              <p className="text-red-400 text-xs mt-1.5">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>Slug</label>
            <input
              {...register("slug")}
              className={`${inputClass} font-mono`}
              placeholder="desert-ruimeibi-case"
            />
            {slugValue && (
              <p className="text-xs text-gray-500 mt-1.5">
                URL:{" "}
                <span className="font-mono text-gray-400">
                  /products/{slugValue}
                </span>
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Category <span className="text-red-400">*</span>
            </label>
            <select
              {...register("category_id")}
              className={`${inputClass} bg-[#0f0f0f] [&>option]:bg-[#0f0f0f] [&>option]:text-white`}
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Gender</label>
            <select
              {...register("gender")}
              className={`${inputClass} bg-[#0f0f0f] text-black [&>option]:bg-[#0f0f0f] [&>option]:text-white`}
            >
              <option value="unisex">Unisex</option>
              <option value="men">Men only</option>
              <option value="women">Women only</option>
              <option value="none">Standalone (not in Men or Women)</option>
            </select>

            <p className="text-xs text-gray-500 mt-1.5">
              {watch("gender") === "none"
                ? "Visible on /products, search, and direct links only — hidden from /men and /women."
                : watch("gender") === "unisex"
                  ? "Visible on both /men and /women."
                  : `Visible on /${watch("gender")} only.`}

              {/* Context hint — ALWAYS shown */}
              <p className="text-xs text-gray-500 mt-1.5">
                {watch("gender") === "none"
                  ? "Visible on /products, search, and direct links only — hidden from /men and /women."
                  : watch("gender") === "unisex"
                    ? "Visible on both /men and /women."
                    : `Visible on /${watch("gender")} only.`}
              </p>

              {/* Amber warning — only when 'none' is selected */}
              {watch("gender") === "none" && (
                <div className="mt-2 bg-amber-500/5 border border-amber-500/20 rounded-lg px-3 py-2 flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-amber-300/80">
                    This product won't appear on the Men or Women collection
                    pages.
                  </p>
                </div>
              )}
            </p>
          </div>

          <div>
            <label className={labelClass}>Brand</label>
            <input
              {...register("brand")}
              className={inputClass}
              placeholder="Ruimeibi"
            />
          </div>

          <div>
            <label className={labelClass}>
              Product SKU (prefix for variants)
            </label>
            <input
              {...register("sku")}
              className={`${inputClass} font-mono`}
              placeholder="DRM"
            />
            <p className="text-xs text-gray-500 mt-1.5">
              Used as prefix for bulk-generated variant SKUs
            </p>
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Short Description</label>
            <input
              {...register("short_description")}
              className={inputClass}
              placeholder="আইফোন কভার, মোবাইল না। প্রিমিয়াম লেদার কেস।"
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Full Description</label>
            <textarea
              {...register("description")}
              rows={4}
              className={`${inputClass} resize-none`}
              placeholder="Detailed description..."
            />
          </div>
        </div>
      </SectionCard>

      {/* ============================================================ */}
      {/* PRICING */}
      {/* ============================================================ */}
      <SectionCard
        icon={DollarSign}
        accent="green"
        title="Pricing"
        subtitle="Default price used by all variants unless overridden"
      >
        <div className="grid md:grid-cols-3 gap-5">
          <div>
            <label className={labelClass}>
              Base Price (Tk) <span className="text-red-400">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              {...register("base_price")}
              className={`${inputClass} tabular-nums`}
            />
            <p className="text-xs text-gray-500 mt-1.5">
              Variants use this price unless they specify their own
            </p>
          </div>

          <div>
            <label className={labelClass}>Compare-at Price (Tk)</label>
            <input
              type="number"
              step="0.01"
              {...register("compare_at_price")}
              className={`${inputClass} tabular-nums`}
            />
          </div>

          <div>
            <label className={labelClass}>Cost Price (Tk)</label>
            <input
              type="number"
              step="0.01"
              {...register("cost_price")}
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>
      </SectionCard>

      {/* ============================================================ */}
      {/* IMAGES */}
      {/* ============================================================ */}
      <SectionCard
        icon={ImageIcon}
        accent="purple"
        title="Images"
        subtitle="First image is the primary thumbnail"
      >
        <ImageUploader
          images={images}
          setImages={setImages}
          productId={initialData?.id || "temp"}
          availableColors={currentVariantColors}
        />
      </SectionCard>

      {/* ============================================================ */}
      {/* VARIANTS */}
      {/* ============================================================ */}
      <SectionCard
        icon={Layers}
        accent="amber"
        title="Variants"
        subtitle={`${variants.length} variant${variants.length !== 1 ? "s" : ""}`}
      >
        {/* ============================================================ */}
        {/* BULK GENERATOR */}
        {/* ============================================================ */}
        {!showBulkGenerator ? (
          <button
            type="button"
            onClick={() => setShowBulkGenerator(true)}
            className="w-full bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl p-4 hover:border-amber-500/50 transition-all duration-300 flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Wand2 className="w-5 h-5 text-amber-400" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-semibold text-sm text-white">
                Bulk Generate Variants
              </p>
              <p className="text-xs text-amber-200/60 mt-0.5">
                Add more variants — existing ones are kept
              </p>
            </div>
            <Plus className="w-4 h-4 text-amber-400" />
          </button>
        ) : (
          <div className="bg-gradient-to-br from-amber-500/[0.05] to-orange-500/[0.05] border border-amber-500/30 rounded-xl p-5 space-y-5">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                  <Wand2 className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Bulk Variant Generator
                  </h3>
                  <p className="text-xs text-amber-200/60 mt-0.5">
                    {bulkColors.filter((c) => c.name).length} colors ×{" "}
                    {bulkModels.length} models ={" "}
                    <span className="text-amber-300 font-bold">
                      {bulkColors.filter((c) => c.name).length *
                        bulkModels.length}{" "}
                      combinations
                    </span>
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    New variants will be added to your existing{" "}
                    {variants.length}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBulkGenerator(false)}
                className="p-1.5 text-gray-500 hover:text-white rounded-lg hover:bg-white/5 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* COLORS */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] uppercase tracking-wider text-gray-500">
                  Colors ({bulkColors.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setBulkColors([...bulkColors, { name: "", hex: "#000000" }])
                  }
                  className="text-[10px] text-amber-300 hover:underline"
                >
                  + Add color
                </button>
              </div>
              <div className="space-y-2">
                {bulkColors.map((c, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="color"
                      value={c.hex}
                      onChange={(e) => {
                        const next = [...bulkColors];
                        next[i].hex = e.target.value;
                        setBulkColors(next);
                      }}
                      className="w-10 h-10 rounded-lg cursor-pointer border border-white/10 bg-transparent shrink-0"
                    />
                    <input
                      value={c.name}
                      onChange={(e) => {
                        const next = [...bulkColors];
                        next[i].name = e.target.value;
                        setBulkColors(next);
                      }}
                      placeholder="Desert Titanium"
                      className="flex-1 bg-white/5 border border-white/10 text-white placeholder-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500/50 transition"
                    />
                    {bulkColors.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setBulkColors(
                            bulkColors.filter((_, idx) => idx !== i),
                          )
                        }
                        className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* MODELS */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] uppercase tracking-wider text-gray-500">
                  Models ({bulkModels.length})
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={addPhoneModels}
                    className="text-[10px] text-cyan-300 hover:underline"
                  >
                    Quick add iPhone models
                  </button>
                </div>
              </div>

              {/* Model input */}
              <div className="flex gap-2 mb-2">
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
                  className="flex-1 bg-white/5 border border-white/10 text-white placeholder-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500/50 transition"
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
                  className="px-4 py-2 bg-white/5 border border-white/10 text-white rounded-lg hover:bg-white/10 text-xs transition"
                >
                  Add
                </button>
              </div>

              {/* Model chips */}
              <div className="flex flex-wrap gap-2">
                {bulkModels.map((m, i) => (
                  <div
                    key={i}
                    className="inline-flex items-center gap-1 bg-white/[0.05] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs"
                  >
                    <span className="text-white">{m}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setBulkModels(bulkModels.filter((_, idx) => idx !== i))
                      }
                      className="text-gray-500 hover:text-red-400 transition"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {bulkModels.length === 0 && (
                  <p className="text-xs text-gray-500 italic">
                    No models yet. Add iPhone models individually or click
                    "Quick add iPhone models" above.
                  </p>
                )}
              </div>
            </div>

            {/* DEFAULTS */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Default Stock per Variant</label>
                <input
                  type="number"
                  value={bulkStock}
                  onChange={(e) => setBulkStock(Number(e.target.value))}
                  className={`${inputClass} tabular-nums`}
                />
                <p className="text-xs text-gray-500 mt-1.5">
                  You can edit individual stock after generating
                </p>
              </div>
              <div>
                <label className={labelClass}>
                  Price Override (Tk) — optional
                </label>
                <input
                  type="number"
                  value={bulkPriceOverride}
                  onChange={(e) =>
                    setBulkPriceOverride(
                      e.target.value ? Number(e.target.value) : "",
                    )
                  }
                  placeholder="Leave empty to use base price"
                  className={`${inputClass} tabular-nums`}
                />
                <p className="text-xs text-gray-500 mt-1.5">
                  Leave empty to inherit the product's base price
                </p>
              </div>
            </div>

            {/* GENERATE BUTTON */}
            <button
              type="button"
              onClick={generateVariants}
              disabled={
                bulkColors.filter((c) => c.name).length === 0 ||
                bulkModels.length === 0
              }
              className="w-full bg-amber-500 text-black py-3 rounded-lg text-xs tracking-wider font-bold hover:bg-amber-400 disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              ADD {bulkColors.filter((c) => c.name).length *
                bulkModels.length}{" "}
              VARIANTS
            </button>
          </div>
        )}

        {/* ============================================================ */}
        {/* EXISTING VARIANT LIST (manual edit) */}
        {/* ============================================================ */}
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-500">
              {variants.length} variant{variants.length !== 1 ? "s" : ""} —
              click any cell to edit
            </p>
            <button
              type="button"
              onClick={addVariant}
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg hover:bg-white/[0.07] hover:border-white/25 transition-all duration-300"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Manually
            </button>
          </div>

          {isEdit &&
            (!initialData?.product_variants ||
              initialData.product_variants.length === 0) && (
              <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-3.5 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-amber-300">
                    This product has no variants yet
                  </p>
                  <p className="text-amber-400/80 mt-0.5">
                    Use bulk generator above or add manually below
                  </p>
                </div>
              </div>
            )}

          {variants.map((variant, i) => (
            <div
              key={variant.id || `new-${i}`}
              className="grid grid-cols-12 gap-2 items-end pb-3 border-b border-white/5 last:border-0"
            >
              <div className="col-span-6 sm:col-span-3">
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5">
                  SKU <span className="text-red-400">*</span>
                </label>
                <input
                  value={variant.sku}
                  onChange={(e) => updateVariant(i, "sku", e.target.value)}
                  placeholder="DRM-DT-IPHONE16"
                  className={`${inputClass} py-2 font-mono text-xs`}
                />
              </div>

              <div className="col-span-6 sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5">
                  Color
                </label>
                <input
                  value={variant.color_name}
                  onChange={(e) =>
                    updateVariant(i, "color_name", e.target.value)
                  }
                  className={`${inputClass} py-2 text-xs`}
                  placeholder="Desert Titanium"
                />
              </div>

              <div className="col-span-3 sm:col-span-1">
                <input
                  type="color"
                  value={variant.color_hex}
                  onChange={(e) =>
                    updateVariant(i, "color_hex", e.target.value)
                  }
                  className="w-full h-9 rounded-lg cursor-pointer border border-white/10 bg-transparent"
                />
              </div>

              <div className="col-span-3 sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5">
                  Model
                </label>
                <input
                  value={variant.size_name}
                  onChange={(e) =>
                    updateVariant(i, "size_name", e.target.value)
                  }
                  className={`${inputClass} py-2 text-xs`}
                  placeholder="iPhone 16 Pro Max"
                />
              </div>

              <div className="col-span-6 sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5">
                  Price (Tk)
                </label>
                <input
                  type="number"
                  value={variant.price || ""}
                  onChange={(e) =>
                    updateVariant(
                      i,
                      "price",
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                  className={`${inputClass} py-2 text-xs tabular-nums`}
                  placeholder="Auto"
                />
              </div>

              <div className="col-span-6 sm:col-span-1">
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5">
                  Stock
                </label>
                <input
                  type="number"
                  value={variant.stock_quantity}
                  onChange={(e) =>
                    updateVariant(i, "stock_quantity", Number(e.target.value))
                  }
                  className={`${inputClass} py-2 text-xs tabular-nums`}
                />
              </div>

              <div className="col-span-3 sm:col-span-1 flex items-end">
                <button
                  type="button"
                  onClick={() => removeVariant(i)}
                  className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* ============================================================ */}
      {/* FLAGS */}
      {/* ============================================================ */}
      <SectionCard
        icon={Sparkles}
        accent="pink"
        title="Flags"
        subtitle="Control visibility across the store"
      >
        <div className="space-y-3">
          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              type="checkbox"
              {...register("featured")}
              className="w-4 h-4 mt-0.5 rounded accent-cyan-500"
            />
            <div>
              <p className="text-sm text-white font-medium group-hover:text-cyan-300 transition">
                Featured
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Show on homepage Best Sellers
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              type="checkbox"
              {...register("is_active")}
              className="w-4 h-4 mt-0.5 rounded accent-cyan-500"
            />
            <div>
              <p className="text-sm text-white font-medium group-hover:text-cyan-300 transition">
                Active
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Visible and purchasable by customers
              </p>
            </div>
          </label>
        </div>
      </SectionCard>

      {/* ============================================================ */}
      {/* SUBMIT */}
      {/* ============================================================ */}
      <div className="flex gap-3 flex-wrap">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 bg-white text-black px-6 py-3.5 rounded-lg text-xs tracking-[0.2em] font-medium hover:bg-gray-200 disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed transition-all duration-300"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              {isEdit ? "UPDATING..." : "CREATING..."}
            </>
          ) : (
            <>
              <Save className="w-3.5 h-3.5" />
              {isEdit ? "UPDATE PRODUCT" : "CREATE PRODUCT"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          disabled={isSubmitting}
          className="border border-white/10 text-gray-300 px-6 py-3.5 rounded-lg text-xs tracking-[0.2em] font-medium hover:bg-white/5 disabled:opacity-50 transition-all duration-300"
        >
          CANCEL
        </button>
      </div>
    </form>
  );
}

/* ============================================================ */
/* Section Card                                                  */
/* ============================================================ */
function SectionCard({
  icon: Icon,
  accent,
  title,
  subtitle,
  children,
}: {
  icon: any;
  accent: "cyan" | "green" | "purple" | "amber" | "pink" | "blue";
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const accents = {
    cyan: {
      bg: "bg-cyan-500/10",
      border: "border-cyan-500/20",
      text: "text-cyan-400",
    },
    green: {
      bg: "bg-green-500/10",
      border: "border-green-500/20",
      text: "text-green-400",
    },
    purple: {
      bg: "bg-purple-500/10",
      border: "border-purple-500/20",
      text: "text-purple-400",
    },
    amber: {
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      text: "text-amber-400",
    },
    pink: {
      bg: "bg-pink-500/10",
      border: "border-pink-500/20",
      text: "text-pink-400",
    },
    blue: {
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      text: "text-blue-400",
    },
  };
  const colors = accents[accent];

  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 md:p-8 space-y-5 transition-all duration-300 hover:border-white/15">
      <div className="flex items-center gap-3 pb-4 border-b border-white/5">
        <div
          className={`w-9 h-9 shrink-0 rounded-lg ${colors.bg} border ${colors.border} flex items-center justify-center`}
        >
          <Icon className={`w-4 h-4 ${colors.text}`} />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-white truncate">{title}</h2>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-0.5 truncate">{subtitle}</p>
          )}
        </div>
      </div>
      <div>{children}</div>
    </div>
  );
}
