import Link from "next/link";
import { ArrowLeft, FolderPlus } from "lucide-react";
import CategoryForm from "@/components/admin/category-form";
import FadeIn from "@/components/animation/fade-in";

export default function NewCategoryPage() {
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
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
            <div style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 14, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <FolderPlus style={{ width: 20, height: 20, color: "var(--ink2)" }} />
            </div>
            <div>
              <p style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--ink2)", marginBottom: 8 }}>
                New
              </p>
              <h1 style={{ font: "700 36px Archivo,sans-serif", color: "var(--ink)", margin: 0, letterSpacing: "-0.02em" }}>
                Add Category
              </h1>
              <p style={{ font: "400 14px Archivo,sans-serif", color: "var(--ink2)", marginTop: 8 }}>
                Create a new category to organize your products
              </p>
            </div>
          </div>
        </FadeIn>

        {/* FORM */}
        <FadeIn y={20} delay={0.1}>
          <CategoryForm />
        </FadeIn>
      </div>
    </div>
  );
}
