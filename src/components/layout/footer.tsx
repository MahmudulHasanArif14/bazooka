import Link from "next/link";
import Image from "next/image";
import NewsletterForm from "./newsletter-form";
import { getSettings } from "@/lib/settings";
import FadeIn from "../animation/fade-in";
import { FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa";

export default async function Footer() {
  const settings = await getSettings();

  const storeName = settings.store_name || "Bazooka Bagz";
  const storeEmail = settings.store_email || "contact@bazookabagz.com";
  const storePhone = settings.store_phone || "+880 1700-000000";
  const storeAddress = settings.store_address || "Dhaka, Bangladesh";

  const facebookUrl = settings.facebook_url || "#";
  const instagramUrl = settings.instagram_url || "#";
  const youtubeUrl = settings.youtube_url || "#";

  return (
    <footer
      className="relative overflow-hidden mt-20"
      style={{
        background: "var(--bg2)",
        color: "var(--ink)",
        borderTop: "1px solid var(--line)",
      }}
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ============================================================ */}
        {/* 1. NEWSLETTER / BRAND PROMISE */}
        {/* ============================================================ */}

        <section
          className="py-16 md:py-20 text-center"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <FadeIn y={20}>
            <div className="flex justify-center mb-5">
              <Image
                src="/assets/bazooka-logo.png"
                alt="Bazooka Bags Emblem Logo"
                width={88}
                height={88}
                className="object-contain"
              />
            </div>

            <h2
              className="text-2xl md:text-4xl uppercase"
              style={{
                fontWeight: 800,
                fontStretch: "125%",
                letterSpacing: "-0.03em",
                color: "var(--ink)",
              }}
            >
              Stay in the Loop
            </h2>

            <p
              className="text-sm md:text-base mt-3 max-w-md mx-auto leading-relaxed"
              style={{ color: "var(--ink2)" }}
            >
              Get notified of limited batch drops, workshop stories, and exclusive subscriber perks.
            </p>

            <div className="max-w-md mx-auto mt-8">
              <NewsletterForm />
            </div>
          </FadeIn>
        </section>

        {/* ============================================================ */}
        {/* 2. FOUR-COLUMN LINKS */}
        {/* ============================================================ */}
        <section className="py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12">
          {/* Column 1: Shop */}
          <FadeIn y={20} delay={0.05}>
            <div>
              <h3
                className="text-xs uppercase mb-5"
                style={{
                  fontWeight: 800,
                  fontStretch: "118%",
                  letterSpacing: "0.08em",
                  color: "var(--ink)",
                }}
              >
                Shop Collection
              </h3>
              <ul className="space-y-3 text-sm">
                {[
                  { href: "/products", label: "All Products" },
                  { href: "/category/backpacks", label: "Backpacks" },
                  { href: "/category/totes", label: "Totes & Carryalls" },
                  { href: "/category/crossbody", label: "Crossbodies & Slings" },
                  { href: "/category/accessories", label: "Small Goods & Accessories" },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors duration-200"
                      style={{ color: "var(--ink2)" }}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          {/* Column 2: Help & Care */}
          <FadeIn y={20} delay={0.1}>
            <div>
              <h3
                className="text-xs uppercase mb-5"
                style={{
                  fontWeight: 800,
                  fontStretch: "118%",
                  letterSpacing: "0.08em",
                  color: "var(--ink)",
                }}
              >
                Customer Care
              </h3>
              <ul className="space-y-3 text-sm">
                {[
                  { href: "/track-order", label: "Track Your Order" },
                  { href: "/shipping", label: "Shipping & Delivery" },
                  { href: "/returns", label: "Returns & Exchanges" },
                  { href: "/faq", label: "Frequently Asked Questions" },
                  { href: "/about", label: "Waxed Canvas Care Guide" },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors duration-200"
                      style={{ color: "var(--ink2)" }}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          {/* Column 3: The Brand */}
          <FadeIn y={20} delay={0.15}>
            <div>
              <h3
                className="text-xs uppercase mb-5"
                style={{
                  fontWeight: 800,
                  fontStretch: "118%",
                  letterSpacing: "0.08em",
                  color: "var(--ink)",
                }}
              >
                The Workshop
              </h3>
              <ul className="space-y-3 text-sm">
                {[
                  { href: "/about", label: "Our Story" },
                  { href: "/about", label: "Materials & Craft" },
                  { href: "/about", label: "Made in Dhaka" },
                  { href: "/terms", label: "Terms of Service" },
                  { href: "/privacy", label: "Privacy Policy" },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors duration-200"
                      style={{ color: "var(--ink2)" }}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          {/* Column 4: Get in Touch */}
          <FadeIn y={20} delay={0.2}>
            <div>
              <h3
                className="text-xs uppercase mb-5"
                style={{
                  fontWeight: 800,
                  fontStretch: "118%",
                  letterSpacing: "0.08em",
                  color: "var(--ink)",
                }}
              >
                Dhaka Workshop
              </h3>

              <p
                className="text-sm italic mb-4 leading-relaxed"
                style={{ color: "var(--ink2)" }}
              >
                Waxed canvas. Solid brass hardware. Handcrafted in Dhaka.
              </p>

              <ul className="space-y-2.5 text-sm" style={{ color: "var(--ink2)" }}>
                <li>
                  <span style={{ color: "var(--ink)", fontWeight: 600 }}>Phone:</span>{" "}
                  <a href={`tel:${storePhone}`} className="hover:underline">
                    {storePhone}
                  </a>
                </li>
                <li>
                  <span style={{ color: "var(--ink)", fontWeight: 600 }}>Email:</span>{" "}
                  <a href={`mailto:${storeEmail}`} className="hover:underline break-all">
                    {storeEmail}
                  </a>
                </li>
                <li>
                  <span style={{ color: "var(--ink)", fontWeight: 600 }}>Location:</span>{" "}
                  {storeAddress}
                </li>
              </ul>

              {/* Social icons */}
              <div className="flex gap-2.5 mt-6">
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105"
                    style={{
                      background: "var(--card)",
                      border: "1px solid var(--line)",
                      color: "var(--ink)",
                    }}
                    aria-label="Facebook"
                  >
                    <FaFacebookF className="w-3.5 h-3.5" />
                  </a>
                )}
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105"
                    style={{
                      background: "var(--card)",
                      border: "1px solid var(--line)",
                      color: "var(--ink)",
                    }}
                    aria-label="Instagram"
                  >
                    <FaInstagram className="w-4 h-4" />
                  </a>
                )}
                {youtubeUrl && (
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105"
                    style={{
                      background: "var(--card)",
                      border: "1px solid var(--line)",
                      color: "var(--ink)",
                    }}
                    aria-label="YouTube"
                  >
                    <FaYoutube className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </FadeIn>
        </section>

      </div>

        {/* ============================================================ */}
        {/* 3. GIANT BRAND WORD — full viewport width, outside max-w container */}
        {/* ============================================================ */}
        <section
          className="overflow-hidden select-none w-full"
          style={{ borderTop: "1px solid var(--line)" }}
        >
          <FadeIn y={40} duration={1}>
            <h2
              className="text-center tracking-[-0.02em] leading-none py-6 pb-10 uppercase"
              style={{
                fontSize: "clamp(3rem, 15vw, 20rem)",
                fontWeight: 900,
                color: "var(--ink)",
                opacity: 0.08,
              }}
            >
              BAZOOKA
            </h2>
          </FadeIn>
        </section>

        {/* ============================================================ */}
        {/* 4. BOTTOM BAR */}
        {/* ============================================================ */}
        <section style={{ borderTop: "1px solid var(--line)" }}>
          <div
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs"
            style={{ color: "var(--ink2)" }}
          >
            <div className="flex items-center gap-3">
              <span
                className="px-2.5 py-1 rounded-full font-medium"
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--line)",
                  color: "var(--ink)",
                }}
              >
                BDT (৳)
              </span>
              <span
                className="px-2.5 py-1 rounded-full font-medium"
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--line)",
                  color: "var(--ink)",
                }}
              >
                English
              </span>
            </div>

            <p className="text-center">
              © {new Date().getFullYear()} {storeName}. Built in Dhaka. Carried everywhere.
            </p>

            <div className="flex items-center gap-5">
              <Link href="/privacy" className="hover:underline">
                Privacy
              </Link>
              <Link href="/terms" className="hover:underline">
                Terms
              </Link>
              <Link href="/returns" className="hover:underline">
                Returns
              </Link>
            </div>
          </div>
        </section>
    </footer>
  );
}
