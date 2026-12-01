"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Menu, X, Search, Heart, User, ShoppingBag } from "lucide-react";

import CartIcon from "./cart-icon";

const MobileDrawer = dynamic(() => import("./mobile-drawer"), {
  ssr: false,
});

type NavItem = {
  href: string;
  label: string;
};

interface HeaderNavProps {
  items: NavItem[];
  storeName: string;
  logoUrl?: string | null;
}

export default function HeaderNav({
  items,
  storeName,
  logoUrl,
}: HeaderNavProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const ticking = useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 20);
        ticking.current = false;
      });
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        className={`
          sticky top-0 inset-x-0 z-50
          w-full
          glass-header
          transition-all duration-300
          ${
            scrolled
              ? "border-b shadow-sm"
              : ""
          }
        `}
        style={{
          background: "var(--glass)",
          borderColor: scrolled ? "var(--line)" : "transparent",
        }}
      >
        <div
          className="mx-auto flex items-center"
          style={{
            maxWidth: 1440,
            padding: "14px clamp(16px, 4vw, 56px)",
            gap: 20,
          }}
        >
          {/* LOGO */}
          <Link
            href="/"
            aria-label={storeName}
            className="shrink-0 flex items-center"
          >
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt={storeName}
                width={44}
                height={44}
                className="object-contain"
                priority
              />
            ) : (
              <Image
                src="/assets/bazooka-logo.png"
                alt={storeName}
                width={44}
                height={44}
                className="object-contain"
                priority
              />
            )}
          </Link>

          {/* DESKTOP NAV — pill container */}
          <nav
            className="hidden lg:flex flex-1 justify-center"
            aria-label="Main"
          >
            <div
              className="flex items-center gap-0.5"
              style={{
                padding: 4,
                borderRadius: 999,
                background: "var(--card)",
                border: "1px solid var(--line)",
              }}
            >
              {items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="whitespace-nowrap transition-colors duration-200"
                    style={{
                      height: 36,
                      padding: "0 15px",
                      borderRadius: 999,
                      display: "flex",
                      alignItems: "center",
                      background: active ? "var(--ink)" : "transparent",
                      color: active ? "var(--bg)" : "var(--ink)",
                      font: "500 14px var(--font-archivo), sans-serif",
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* RIGHT ACTIONS */}
          <div className="ml-auto flex items-center gap-2">
            {/* Search */}
            <Link
              href="/search"
              aria-label="Search"
              className="hidden sm:grid place-items-center rounded-full transition-all duration-150 hover:opacity-80 active:scale-[0.97]"
              style={{
                width: 44,
                height: 44,
                background: "var(--card)",
                border: "1px solid var(--line)",
                color: "var(--ink)",
              }}
            >
              <Search className="w-5 h-5" />
            </Link>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="hidden lg:grid place-items-center rounded-full transition-all duration-150 hover:opacity-80 active:scale-[0.97]"
              style={{
                width: 44,
                height: 44,
                background: "var(--card)",
                border: "1px solid var(--line)",
                color: "var(--ink)",
              }}
            >
              <Heart className="w-5 h-5" />
            </Link>

            {/* Account */}
            <Link
              href="/account"
              aria-label="Account"
              className="hidden lg:grid place-items-center rounded-full transition-all duration-150 hover:opacity-80 active:scale-[0.97]"
              style={{
                width: 44,
                height: 44,
                background: "var(--card)",
                border: "1px solid var(--line)",
                color: "var(--ink)",
              }}
            >
              <User className="w-5 h-5" />
            </Link>

            {/* Cart / Bag */}
            <div
              className="flex items-center gap-2 rounded-full cursor-pointer transition-transform duration-150 active:scale-[0.97]"
              style={{
                height: 44,
                padding: "0 16px 0 12px",
                background: "var(--ink)",
                color: "var(--bg)",
                font: "600 14px var(--font-archivo), sans-serif",
              }}
            >
              <CartIcon />
            </div>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="lg:hidden grid place-items-center rounded-full transition-colors duration-200"
              style={{
                width: 44,
                height: 44,
                background: "var(--card)",
                border: "1px solid var(--line)",
                color: "var(--ink)",
              }}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <MobileDrawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          items={items}
          storeName={storeName}
          logoUrl={logoUrl}
          isActive={isActive}
        />
      )}
    </>
  );
}
