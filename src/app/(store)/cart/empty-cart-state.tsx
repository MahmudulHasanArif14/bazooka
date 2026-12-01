import Link from "next/link";
import { ShoppingBag, ArrowRight } from "lucide-react";
import FadeIn from "@/components/animation/fade-in";
import { ProductGrid } from "@/components/products/product-grid";

type Product = {
  id: string;
  name: string;
  slug: string;
  base_price: number;
  compare_at_price: number | null;
  product_images: { image_url: string; is_primary: boolean }[];
  product_variants: {
    id: string;
    price: number | null;
    stock_quantity: number;
    color_hex: string | null;
    color_name: string | null;
  }[];
};

export default function EmptyCartState({ products }: { products: Product[] }) {
  return (
    <div
      className="min-h-screen relative"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <div
        className="relative mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24"
        style={{ maxWidth: 1440 }}
      >
        {/* EMPTY HERO */}
        <FadeIn y={30}>
          <div className="text-center mb-16 md:mb-24 max-w-lg mx-auto">
            <div
              className="w-20 h-20 md:w-24 md:h-24 rounded-full mx-auto flex items-center justify-center mb-6"
              style={{
                background: "var(--card)",
                border: "1px solid var(--line)",
                color: "var(--ink)",
              }}
            >
              <ShoppingBag className="w-9 h-9" />
            </div>

            <h1
              className="text-3xl md:text-4xl uppercase mb-3"
              style={{
                fontWeight: 800,
                fontStretch: "125%",
                letterSpacing: "-0.03em",
              }}
            >
              Your Bag is Empty
            </h1>

            <p
              className="leading-relaxed mb-8 text-base"
              style={{ color: "var(--ink2)" }}
            >
              Looks like you haven&apos;t added any waxed canvas bags yet. Browse our best sellers to find your everyday companion.
            </p>

            <Link
              href="/products"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-xs font-bold tracking-wider uppercase transition-transform duration-150 active:scale-[0.98]"
              style={{
                background: "var(--ink)",
                color: "var(--bg)",
              }}
            >
              Shop Collection
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </FadeIn>

        {/* RECOMMENDED PRODUCTS */}
        {products.length > 0 && (
          <div>
            <FadeIn y={20}>
              <div className="text-center mb-12">
                <span
                  className="text-xs uppercase font-semibold tracking-widest block mb-2"
                  style={{ color: "var(--ink2)" }}
                >
                  Featured
                </span>
                <h2
                  className="text-2xl md:text-3xl uppercase"
                  style={{
                    fontWeight: 800,
                    fontStretch: "125%",
                    letterSpacing: "-0.03em",
                  }}
                >
                  Recommended For You
                </h2>
              </div>
            </FadeIn>

            <ProductGrid products={products} />
          </div>
        )}
      </div>
    </div>
  );
}
