import ProductCard from "./product-card";
import { getWishlistProductIds } from "@/actions/wishlist";
import StaggerChildren from "@/components/animation/stagger-children";
import { ShoppingBag } from "lucide-react";

export async function ProductGrid({
  products,
  emptyMessage,
}: {
  products: any[];
  emptyMessage?: string;
}) {
  if (!products.length) {
    return (
      <div
        className="rounded-3xl p-12 text-center"
        style={{
          background: "var(--card)",
          border: "1px solid var(--line)",
        }}
      >
        <div className="relative inline-flex mb-6">
          <div
            className="relative flex items-center justify-center"
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              background: "var(--bg)",
              border: "1px solid var(--line)",
            }}
          >
            <ShoppingBag className="w-7 h-7" style={{ color: "var(--green)" }} />
          </div>
        </div>
        <h3
          className="text-lg mb-2"
          style={{ fontWeight: 800, fontStretch: "118%", color: "var(--ink)" }}
        >
          {emptyMessage || "No products found"}
        </h3>
        <p className="text-sm max-w-md mx-auto" style={{ color: "var(--ink2)" }}>
          Try adjusting your filters, or browse our other collections.
        </p>
      </div>
    );
  }

  const wishlistIds = await getWishlistProductIds();
  const wishlistSet = new Set(wishlistIds);

  return (
    <StaggerChildren
      stagger={0.08}
      y={30}
      className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
      style={{ gap: "28px 18px" }}
      selector=":scope > div"
    >
      {products.map((product) => (
        <div key={product.id}>
          <ProductCard
            product={product}
            isInWishlist={wishlistSet.has(product.id)}
          />
        </div>
      ))}
    </StaggerChildren>
  );
}
