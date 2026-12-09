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
  Megaphone,
} from "lucide-react";
import { logout } from "@/actions/auth";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Store",
    items: [
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
      { href: "/admin/inventory", label: "Inventory", icon: Warehouse },
      { href: "/admin/coupons", label: "Coupons", icon: Ticket },
      { href: "/admin/reviews", label: "Reviews", icon: Star },
      { href: "/admin/promo-offers", label: "Promo Offers", icon: Megaphone },
    ],
  },
  {
    label: "Customers",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
      { href: "/admin/customers", label: "Customers", icon: Users },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileOpen(false); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const NavItems = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      {NAV_GROUPS.map((group) => (
        <div key={group.label} style={{ display: "flex", flexDirection: "column", gap: 2, paddingTop: 12, flex: "none" }}>
          <span
            style={{
              padding: "0 12px 4px",
              font: "600 11px Archivo,sans-serif",
              color: "var(--ink2)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
            }}
          >
            {group.label}
          </span>
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  height: mobile ? 46 : 38,
                  padding: "0 12px",
                  borderRadius: 11,
                  border: "none",
                  background: active ? "rgba(14,90,59,0.10)" : "transparent",
                  color: active ? "var(--green)" : "var(--ink2)",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  font: `${mobile ? "500 15px" : "500 14px"} Archivo,sans-serif`,
                  cursor: "pointer",
                  textDecoration: "none",
                  flex: "none",
                  transition: "background-color 0.15s ease, color 0.15s ease",
                  fontWeight: active ? 600 : 500,
                }}
              >
                <Icon className="w-[19px] h-[19px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header
        className="md:hidden fixed top-0 left-0 right-0 z-40 h-14 flex items-center justify-between"
        style={{
          padding: "0 clamp(14px,3vw,24px)",
          background: "var(--glass)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <Link href="/admin" style={{ textDecoration: "none" }}>
          <span style={{ font: "900 17px Archivo,sans-serif", fontStretch: "125%", letterSpacing: "-0.02em", color: "var(--ink)" }}>
            BAZOOKA{" "}
          </span>
          <span style={{ font: "500 17px Archivo,sans-serif", color: "var(--ink2)" }}>Admin</span>
        </Link>

        <button
          onClick={() => setMobileOpen(true)}
          style={{ width: 44, height: 44, borderRadius: 12, border: "1px solid var(--line)", background: "var(--card)", color: "var(--ink)", display: "grid", placeItems: "center", cursor: "pointer" }}
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex shrink-0 flex-col sticky top-0 h-screen overflow-auto"
        style={{
          width: 220,
          background: "var(--bg)",
          borderRight: "1px solid var(--line)",
          padding: "18px 12px",
          gap: 4,
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "4px 8px 16px" }}>
          <Link href="/admin" style={{ textDecoration: "none" }}>
            <span style={{ font: "900 17px Archivo,sans-serif", fontStretch: "125%", letterSpacing: "-0.02em", color: "var(--ink)" }}>
              BAZOOKA{" "}
            </span>
            <span style={{ font: "500 17px Archivo,sans-serif", color: "var(--ink2)" }}>Admin</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto" style={{ display: "flex", flexDirection: "column" }}>
          <NavItems />
        </nav>

        {/* Footer */}
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 2, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
          <Link
            href="/"
            target="_blank"
            style={{
              height: 38,
              padding: "0 12px",
              borderRadius: 11,
              textDecoration: "none",
              background: "transparent",
              color: "var(--ink2)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              font: "500 14px Archivo,sans-serif",
            }}
          >
            <Store className="w-[19px] h-[19px] shrink-0" />
            <span>View Store</span>
          </Link>

          <form action={logout}>
            <button
              type="submit"
              style={{
                width: "100%",
                height: 38,
                padding: "0 12px",
                borderRadius: 11,
                border: "none",
                background: "transparent",
                color: "var(--ink2)",
                display: "flex",
                alignItems: "center",
                gap: 12,
                font: "500 14px Archivo,sans-serif",
                cursor: "pointer",
              }}
            >
              <LogOut className="w-[19px] h-[19px] shrink-0" />
              <span>Sign Out</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile overlay */}
      <div
        onClick={() => setMobileOpen(false)}
        className={`md:hidden fixed inset-0 z-40 transition-opacity duration-300 ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        style={{ background: "rgba(13,43,32,0.4)", backdropFilter: "blur(4px)" }}
        aria-hidden="true"
      />

      {/* Mobile drawer */}
      <aside
        className={`md:hidden fixed top-0 left-0 bottom-0 z-50 flex flex-col overflow-auto transition-transform duration-300 ease-out ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{
          width: "min(300px,86vw)",
          background: "var(--bg)",
          padding: "18px 12px",
          gap: 4,
        }}
      >
        {/* Drawer header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "4px 8px 16px" }}>
          <Link href="/admin" style={{ textDecoration: "none" }}>
            <span style={{ font: "900 17px Archivo,sans-serif", fontStretch: "125%", letterSpacing: "-0.02em", color: "var(--ink)" }}>
              BAZOOKA{" "}
            </span>
            <span style={{ font: "500 17px Archivo,sans-serif", color: "var(--ink2)" }}>Admin</span>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            style={{ width: 36, height: 36, borderRadius: 10, border: "1px solid var(--line)", background: "var(--card)", color: "var(--ink)", display: "grid", placeItems: "center", cursor: "pointer", flex: "none" }}
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <NavItems mobile />
        </nav>

        {/* Drawer footer */}
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 2, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
          <Link
            href="/"
            target="_blank"
            style={{
              height: 46,
              padding: "0 12px",
              borderRadius: 11,
              textDecoration: "none",
              background: "transparent",
              color: "var(--ink2)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              font: "500 15px Archivo,sans-serif",
            }}
          >
            <Store className="w-5 h-5 shrink-0" />
            <span>View Store</span>
          </Link>
          <form action={logout}>
            <button
              type="submit"
              style={{
                width: "100%",
                height: 46,
                padding: "0 12px",
                borderRadius: 11,
                border: "none",
                background: "transparent",
                color: "var(--ink2)",
                display: "flex",
                alignItems: "center",
                gap: 12,
                font: "500 15px Archivo,sans-serif",
                cursor: "pointer",
              }}
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span>Sign Out</span>
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
