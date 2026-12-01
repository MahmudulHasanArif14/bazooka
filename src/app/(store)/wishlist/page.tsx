import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import FadeIn from "@/components/animation/fade-in";
import StaggerChildren from "@/components/animation/stagger-children";
import WishlistCard from "./wishlist-card";

export default async function WishlistPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/wishlist");
  }

  const { data: wishlist } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!wishlist) {
    return <EmptyWishlist />;
  }

  const { data: items } = await supabase
    .from("wishlist_items")
    .select(
      `
      id, created_at, product_id,
      products (
        id, name, slug, base_price, compare_at_price, is_active,
        product_images (image_url, is_primary),
        product_variants (id, price, stock_quantity, color_hex, color_name)
      )
    `,
    )
    .eq("wishlist_id", wishlist.id)
    .order("created_at", { ascending: false });

  const validItems =
    items?.filter((i: any) => i.products && i.products.is_active) || [];

  if (validItems.length === 0) {
    return <EmptyWishlist />;
  }

  return (
    <div
      className="min-h-screen relative"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <div
        className="relative mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-8 md:space-y-10"
        style={{ maxWidth: 1440 }}
      >
        {/* HEADER */}
        <FadeIn y={20}>
          <div
            className="pb-8"
            style={{ borderBottom: "1px solid var(--line)" }}
          >
            <span
              className="text-xs uppercase font-semibold tracking-widest block mb-2"
              style={{ color: "var(--ink2)" }}
            >
              Saved Items
            </span>

            <div className="flex justify-between items-end flex-wrap gap-4">
              <div>
                <h1
                  className="uppercase mb-2"
                  style={{
                    fontWeight: 800,
                    fontStretch: "125%",
                    fontSize: "clamp(34px, 4.5vw, 64px)",
                    lineHeight: 1,
                    letterSpacing: "-0.035em",
                  }}
                >
                  My Wishlist
                </h1>
                <p style={{ color: "var(--ink2)" }}>
                  {validItems.length}{" "}
                  {validItems.length === 1 ? "saved piece" : "saved pieces"}
                </p>
              </div>

              <Link
                href="/products"
                className="group inline-flex items-center gap-2 text-xs uppercase font-bold tracking-wider hover:underline"
                style={{ color: "var(--ink)" }}
              >
                Continue Shopping
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
              </Link>
            </div>
          </div>
        </FadeIn>

        {/* WISHLIST GRID */}
        <StaggerChildren
          stagger={0.08}
          y={20}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
        >
          {validItems.map((item: any) => (
            <WishlistCard key={item.id} item={item} />
          ))}
        </StaggerChildren>
      </div>
    </div>
  );
}

function EmptyWishlist() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <div className="text-center max-w-md py-20">
        <div
          className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-6"
          style={{
            background: "var(--card)",
            border: "1px solid var(--line)",
            color: "var(--ink)",
          }}
        >
          <Heart className="w-8 h-8" />
        </div>
        <h2
          className="text-2xl uppercase mb-3"
          style={{
            fontWeight: 800,
            fontStretch: "125%",
            letterSpacing: "-0.03em",
          }}
        >
          Your Wishlist is Empty
        </h2>
        <p className="text-sm mb-8" style={{ color: "var(--ink2)" }}>
          Save bags you love to keep track of limited edition runs and workshop restocking.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-full text-xs font-bold uppercase tracking-wider"
          style={{
            background: "var(--ink)",
            color: "var(--bg)",
          }}
        >
          Explore Collection
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
