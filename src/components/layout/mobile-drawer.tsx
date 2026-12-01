"use client";

import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X, Search, Heart, User } from "lucide-react";

type NavItem = {
  href: string;
  label: string;
};

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  items: NavItem[];
  storeName: string;
  logoUrl?: string | null;
  isActive: (href: string) => boolean;
}

export default function MobileDrawer({
  open,
  onClose,
  items,
  storeName,
  logoUrl,
  isActive,
}: MobileDrawerProps) {
  return (
    <>
      {/* Scrim overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[70] lg:hidden"
            style={{ background: "var(--scrim)" }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Drawer — left side per reference */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="fixed top-0 left-0 bottom-0 z-[71] flex flex-col overflow-auto lg:hidden"
            style={{
              width: "min(360px, 88vw)",
              background: "var(--bg)",
            }}
            aria-label="Menu"
          >
            {/* Header */}
            <div
              className="flex items-center justify-between"
              style={{ padding: 20, marginBottom: 12 }}
            >
              <Link href="/" onClick={onClose} className="flex items-center">
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt={storeName}
                    width={36}
                    height={36}
                    className="object-contain"
                  />
                ) : (
                  <Image
                    src="/assets/bazooka-logo.png"
                    alt={storeName}
                    width={36}
                    height={36}
                    className="object-contain"
                  />
                )}
                <span
                  style={{
                    marginLeft: 10,
                    font: "900 20px var(--font-archivo), sans-serif",
                    fontStretch: "125%",
                    color: "var(--ink)",
                  }}
                >
                  BAZOOKA BAGZ
                </span>
              </Link>
              <button
                aria-label="Close menu"
                onClick={onClose}
                className="grid place-items-center rounded-full"
                style={{
                  width: 44,
                  height: 44,
                  background: "var(--card)",
                  border: "none",
                  color: "var(--ink)",
                  cursor: "pointer",
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Nav items */}
            <div className="flex flex-col gap-2 px-5">
              {items.map((item, index) => {
                const active = isActive(item.href);
                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.035, duration: 0.25 }}
                  >
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className="block text-left transition-colors duration-200"
                      style={{
                        height: 52,
                        padding: "0 16px",
                        borderRadius: 14,
                        display: "flex",
                        alignItems: "center",
                        background: active ? "var(--ink)" : "var(--card)",
                        color: active ? "var(--bg)" : "var(--ink)",
                        font: "700 20px var(--font-archivo), sans-serif",
                        fontStretch: "112%",
                        border: "none",
                      }}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Divider */}
            <div
              style={{
                height: 1,
                background: "var(--line)",
                margin: "12px 20px",
              }}
            />

            {/* Bottom links */}
            <div className="flex flex-col gap-2 px-5 pb-5">
              <Link
                href="/wishlist"
                onClick={onClose}
                className="flex items-center gap-3 transition-colors duration-200"
                style={{
                  height: 48,
                  padding: "0 16px",
                  borderRadius: 14,
                  background: "var(--card)",
                  color: "var(--ink)",
                  font: "500 16px var(--font-archivo), sans-serif",
                }}
              >
                <Heart className="w-5 h-5" />
                Wishlist
              </Link>
              <Link
                href="/account"
                onClick={onClose}
                className="flex items-center gap-3 transition-colors duration-200"
                style={{
                  height: 48,
                  padding: "0 16px",
                  borderRadius: 14,
                  background: "var(--card)",
                  color: "var(--ink)",
                  font: "500 16px var(--font-archivo), sans-serif",
                }}
              >
                <User className="w-5 h-5" />
                Account
              </Link>
              <Link
                href="/search"
                onClick={onClose}
                className="flex items-center gap-3 transition-colors duration-200"
                style={{
                  height: 48,
                  padding: "0 16px",
                  borderRadius: 14,
                  background: "var(--card)",
                  color: "var(--ink)",
                  font: "500 16px var(--font-archivo), sans-serif",
                }}
              >
                <Search className="w-5 h-5" />
                Search
              </Link>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
