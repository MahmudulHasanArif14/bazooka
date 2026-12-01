import { getSettings } from "@/lib/settings";
import { getNavCategories } from "@/lib/nav";
import HeaderNav from "./header-nav";

export default async function Header() {
  const [settings, categories] = await Promise.all([
    getSettings(),
    getNavCategories(),
  ]);

  const storeName = settings.store_name || "Bazooka Bagz";
  const logoUrl = settings.store_logo_url || null;

  const navItems = [
    { href: "/", label: "Home" },
    ...(categories || []).map((c) => ({
      href: `/category/${c.slug}`,
      label: c.name,
    })),
    { href: "/about", label: "About Us" },
    { href: "/track-order", label: "Track Order" },
  ];

  return <HeaderNav items={navItems} storeName={storeName} logoUrl={logoUrl} />;
}
