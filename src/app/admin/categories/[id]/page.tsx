import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FolderTree, ExternalLink } from "lucide-react";
import CategoryForm from "@/components/admin/category-form";
import FadeIn from "@/components/animation/fade-in";

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createClient();
  const { id } = await params;

  const { data: category } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .single();

  if (!category) notFound();

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }} className="relative">
      <div className="p-6 md:p-8 space-y-6 max-w-3xl">
        {/* BACK LINK */}
        <FadeIn y={10}>
          <Link
            href="/admin/categories"
            style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 14, color: "var(--ink2)", textDecoration: "none" }}
            className="group"
          >
            <ArrowLeft style={{ width: 16, height: 16 }} className="group-hover:-translate-x-1 transition" />
            Back to categories
          </Link>
        </FadeIn>

        {/* HEADER */}
        <FadeIn y={20}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
              <div style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 14, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <FolderTree style={{ width: 20, height: 20, color: "var(--ink2)" }} />
              </div>
              <div>
                <p style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--ink2)", marginBottom: 8 }}>
                  Category
                </p>
                <h1 style={{ font: "700 36px Archivo,sans-serif", color: "var(--ink)", margin: 0, letterSpacing: "-0.02em" }}>
                  Edit Category
                </h1>
                <p style={{ font: "400 14px Archivo,sans-serif", color: "var(--ink2)", marginTop: 8 }}>
                  Editing{" "}
                  <span style={{ fontWeight: 600, color: "var(--ink)" }}>
                    {category.name}
                  </span>
                </p>
              </div>
            </div>

            <Link
              href={`/category/${category.slug}`}
              target="_blank"
              style={{ display: "inline-flex", alignItems: "center", gap: 8, font: "500 12px Archivo,sans-serif", border: "1px solid var(--line)", color: "var(--ink2)", padding: "7px 14px", borderRadius: 10, textDecoration: "none" }}
            >
              <ExternalLink style={{ width: 12, height: 12 }} />
              View on store
            </Link>
          </div>
        </FadeIn>

        {/* FORM */}
        <FadeIn y={20} delay={0.1}>
          <CategoryForm initialData={category} />
        </FadeIn>
      </div>
    </div>
  );
}
