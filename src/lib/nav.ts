import { unstable_cache } from "next/cache";
import { createStaticClient } from "@/lib/supabase/static";

export type NavCategory = { name: string; slug: string };

/**
 * Top-level categories for the site header.
 *
 * This deliberately uses the cookie-free static client. The header previously
 * used the cookie-bound server client, which made `cookies()` a dependency of
 * the (store) layout and therefore forced EVERY store route — including purely
 * static pages like /faq and /privacy — to be dynamically rendered on demand,
 * with a Supabase round trip on every navigation.
 *
 * Nav categories are public, shared, and rarely change, so they are cached.
 */
export const getNavCategories = unstable_cache(
  async (): Promise<NavCategory[]> => {
    const supabase = createStaticClient();
    const { data, error } = await supabase
      .from("categories")
      .select("name, slug")
      .eq("is_active", true)
      .order("sort_order")
      .limit(5);

    if (error || !data) {
      console.error("[getNavCategories] error:", error);
      return [];
    }

    return data;
  },
  ["nav-categories"],
  { revalidate: 300, tags: ["categories"] },
);
