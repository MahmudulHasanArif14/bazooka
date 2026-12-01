"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  BarChart3,
  Settings,
  Ticket,
  Star,
  Warehouse,
  Menu,
  X,
  LogOut,
  Store,
} from "lucide-react";
import { logout } from "@/actions/auth";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/inventory", label: "Inventory", icon: Warehouse },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className="relative flex items-center gap-3 px-3 rounded-lg text-sm font-medium transition-all duration-200 group"
            style={{
              paddingTop: mobile ? 12 : 10,
              paddingBottom: mobile ? 12 : 10,
              background: active ? "rgba(14,90,59,0.10)" : "transparent",
              color: active ? "var(--green)" : "var(--ink2)",
            }}
          >
            {active && (
              <span
                className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                style={{ background: "var(--green)" }}
              />
            )}
            <Icon className={`w-4 h-4 shrink-0 transition-transform duration-200 ${active ? "" : "group-hover:scale-110"}`} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header
        className="md:hidden fixed top-0 left-0 right-0 z-40 h-16 flex items-center justify-between px-4"
        style={{
          background: "var(--card)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <Link href="/admin" className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "var(--ink)", color: "var(--onGreen)" }}
          >
            <span className="text-sm font-bold">B</span>
          </div>
          <div>
            <p className="text-sm font-bold tracking-widest leading-none" style={{ color: "var(--ink)" }}>
              BAZOOKA
            </p>
            <p className="text-[8px] tracking-[0.3em] leading-none mt-0.5" style={{ color: "var(--ink2)" }}>
              ADMIN
            </p>
          </div>
        </Link>

        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 -mr-1 rounded-lg transition-colors duration-200"
          style={{ color: "var(--ink2)" }}
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex w-64 shrink-0 flex-col sticky top-0 h-screen"
        style={{
          background: "var(--card)",
          borderRight: "1px solid var(--line)",
        }}
      >
        {/* Logo */}
        <div className="p-6" style={{ borderBottom: "1px solid var(--line)" }}>
          <Link href="/admin" className="block group">
            <h1
              className="text-xl font-extrabold tracking-widest uppercase"
              style={{ color: "var(--ink)" }}
            >
              Bazooka
            </h1>
            <p
              className="text-[9px] tracking-[0.3em] mt-0.5 uppercase"
              style={{ color: "var(--ink2)" }}
            >
              Admin Panel
            </p>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <NavLinks />
        </nav>

        {/* Footer */}
        <div className="p-3 space-y-1" style={{ borderTop: "1px solid var(--line)" }}>
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200"
            style={{ color: "var(--ink2)" }}
          >
            <Store className="w-4 h-4 shrink-0" />
            View Store
          </Link>

          <form action={logout}>
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200"
              style={{ color: "var(--ink2)" }}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile overlay */}
      <div
        onClick={() => setMobileOpen(false)}
        className={`md:hidden fixed inset-0 z-40 transition-opacity duration-300 ${
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        style={{ background: "rgba(13,43,32,0.4)", backdropFilter: "blur(4px)" }}
        aria-hidden="true"
      />

      {/* Mobile drawer */}
      <aside
        className={`md:hidden fixed top-0 left-0 bottom-0 w-[85%] max-w-sm z-50 flex flex-col transition-transform duration-300 ease-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          background: "var(--card)",
          borderRight: "1px solid var(--line)",
        }}
      >
        {/* Drawer header */}
        <div
          className="flex items-center justify-between p-5"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <div>
            <h1 className="text-xl font-extrabold tracking-widest uppercase" style={{ color: "var(--ink)" }}>
              Bazooka
            </h1>
            <p className="text-[9px] tracking-[0.3em] uppercase mt-0.5" style={{ color: "var(--ink2)" }}>
              Admin Panel
            </p>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="p-2 rounded-lg transition-colors duration-200"
            style={{ color: "var(--ink2)" }}
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <NavLinks mobile />
        </nav>

        {/* Drawer footer */}
        <div className="p-3 space-y-1" style={{ borderTop: "1px solid var(--line)" }}>
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors duration-200"
            style={{ color: "var(--ink2)" }}
          >
            <Store className="w-4 h-4 shrink-0" />
            View Store
          </Link>

          <form action={logout}>
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors duration-200"
              style={{ color: "var(--ink2)" }}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              Sign Out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
