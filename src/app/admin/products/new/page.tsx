import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ArrowLeft, PackagePlus } from "lucide-react";
import ProductForm from "@/components/admin/product-form";
import FadeIn from "@/components/animation/fade-in";

export default async function NewProductPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }} className="relative">
      <div className="p-6 md:p-8 space-y-6 max-w-5xl">
        {/* BACK LINK */}
        <FadeIn y={10}>
          <Link
            href="/admin/products"
            style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 14, color: "var(--ink2)", textDecoration: "none" }}
            className="group"
          >
            <ArrowLeft style={{ width: 16, height: 16 }} className="group-hover:-translate-x-1 transition" />
            Back to products
          </Link>
        </FadeIn>

        {/* HEADER */}
        <FadeIn y={20}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
            <div style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 14, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <PackagePlus style={{ width: 20, height: 20, color: "var(--ink2)" }} />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--ink2)", marginBottom: 8 }}>
                New
              </p>

              <h1 style={{ font: "700 36px Archivo,sans-serif", color: "var(--ink)", margin: 0, letterSpacing: "-0.02em" }}>
                Add New Product
              </h1>

              <p style={{ font: "400 14px Archivo,sans-serif", color: "var(--ink2)", marginTop: 8 }}>
                Create a new product and add it to your store catalog.
              </p>
            </div>
          </div>
        </FadeIn>

        {/* FORM */}
        <FadeIn y={20} delay={0.1}>
          <ProductForm categories={categories || []} />
        </FadeIn>
      </div>
    </div>
  );
}
