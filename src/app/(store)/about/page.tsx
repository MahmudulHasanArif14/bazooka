import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import {
  Mail,
  Phone,
  MapPin,
  Truck,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import FadeIn from "@/components/animation/fade-in";
import StaggerChildren from "@/components/animation/stagger-children";
import Image from "next/image";

export const metadata: Metadata = {
  title: "About Us | Bazooka Bagz",
  description:
    "Learn about Bazooka Bagz — waxed canvas bags and backpacks handcrafted in our Dhaka workshop with solid brass hardware. Built for the commute you actually have.",
  alternates: { canonical: "/about" },
};

export const revalidate = 3600;

export default async function AboutPage() {
  const settings = await getSettings();

  const storeName = settings.store_name || "Bazooka Bagz";
  const storeEmail = settings.store_email || "contact@bazookabagz.com";
  const storePhone = settings.store_phone || "+880 1700-000000";
  const storeAddress = settings.store_address || "Dhaka, Bangladesh";

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      {/* HERO */}
      <section
        className="relative"
        style={{ borderBottom: "1px solid var(--line)" }}
      >
        <div
          className="relative mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 text-center"
          style={{ maxWidth: 840 }}
        >
          <FadeIn y={20}>
            <div className="flex justify-center mb-6">
              <Image
                src="/assets/bazooka-logo.png"
                alt="Bazooka Emblem Logo"
                width={64}
                height={64}
                className="object-contain"
              />
            </div>
            <span
              className="text-xs uppercase font-semibold tracking-widest block mb-3"
              style={{ color: "var(--ink2)" }}
            >
              The Dhaka Workshop
            </span>
          </FadeIn>

          <FadeIn y={30} delay={0.1}>
            <h1
              className="uppercase mb-4"
              style={{
                fontWeight: 800,
                fontStretch: "125%",
                fontSize: "clamp(38px, 6vw, 76px)",
                lineHeight: 0.95,
                letterSpacing: "-0.035em",
              }}
            >
              {storeName}
            </h1>
          </FadeIn>

          <FadeIn y={30} delay={0.2}>
            <p
              className="mt-6 max-w-xl mx-auto leading-relaxed text-base md:text-lg"
              style={{ color: "var(--ink2)" }}
            >
              Waxed canvas bags, padded sleeves and solid brass hardware — built in our Dhaka studio for the streets you actually ride.
            </p>
          </FadeIn>
        </div>
      </section>

      {/* STATS BAR */}
      <section style={{ borderBottom: "1px solid var(--line)" }}>
        <div
          className="mx-auto px-4 sm:px-6 lg:px-8 py-10"
          style={{ maxWidth: 1080 }}
        >
          <StaggerChildren
            stagger={0.1}
            y={20}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center"
            selector=":scope > div"
          >
            <Stat value="100%" label="Handcrafted in Dhaka" />
            <Stat value="Solid Brass" label="Hardware" />
            <Stat value="Lifetime" label="Craft Guarantee" />
            <Stat value="30 Days" label="Hassle-Free Returns" />
          </StaggerChildren>
        </div>
      </section>

      {/* WORKSHOP STORY */}
      <section
        className="mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24"
        style={{ maxWidth: 1080 }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <FadeIn y={30}>
            <div
              className="relative aspect-[4/5] rounded-[28px] overflow-hidden"
              style={{
                background: "var(--card)",
                border: "1px solid var(--line)",
              }}
            >
              <Image
                src="/assets/heroLeft.webp"
                alt="Dhaka workshop craftsmanship"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </FadeIn>

          <FadeIn y={30} delay={0.15}>
            <div className="space-y-6">
              <span
                style={{
                  color: "var(--brown)",
                  fontWeight: 700,
                  fontSize: 12,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                }}
              >
                Our Origins
              </span>
              <h2
                className="uppercase"
                style={{
                  fontWeight: 800,
                  fontStretch: "125%",
                  fontSize: "clamp(30px, 4vw, 48px)",
                  lineHeight: 1,
                  letterSpacing: "-0.03em",
                }}
              >
                Made in Dhaka. Carried everywhere.
              </h2>
              <p className="leading-relaxed" style={{ color: "var(--ink2)" }}>
                Bazooka Bagz started with a simple frustration: bags that couldn&apos;t survive a sudden Dhaka downpour or the bumps of daily rickshaw travel. We took heavyweight cotton duck canvas, hand-waxed it with paraffin wax, and fitted solid brass buckles that never rust.
              </p>
              <p className="leading-relaxed" style={{ color: "var(--ink2)" }}>
                Each piece develops its own unique patina over time — telling the story of every train commute, weekend getaway, and street corner you explore.
              </p>
              <div className="pt-2">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-full text-xs font-bold tracking-wider uppercase transition-transform active:scale-[0.98]"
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
          </FadeIn>
        </div>
      </section>

      {/* CONTACT INFORMATION */}
      <section
        style={{
          borderTop: "1px solid var(--line)",
          background: "var(--bg2)",
        }}
      >
        <div
          className="mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center"
          style={{ maxWidth: 720 }}
        >
          <FadeIn y={20}>
            <h2
              className="text-2xl uppercase mb-4"
              style={{
                fontWeight: 800,
                fontStretch: "125%",
                letterSpacing: "-0.02em",
              }}
            >
              Get in Touch
            </h2>
            <p className="text-sm mb-8" style={{ color: "var(--ink2)" }}>
              Have questions about sizing, customization, or wholesale orders? Drop by our studio or send us a message.
            </p>

            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4" style={{ color: "var(--brown)" }} />
                <span>{storeAddress}</span>
              </span>
              <a href={`tel:${storePhone}`} className="flex items-center gap-2 hover:underline">
                <Phone className="w-4 h-4" style={{ color: "var(--green)" }} />
                <span>{storePhone}</span>
              </a>
              <a href={`mailto:${storeEmail}`} className="flex items-center gap-2 hover:underline">
                <Mail className="w-4 h-4" style={{ color: "var(--ink)" }} />
                <span>{storeEmail}</span>
              </a>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div
      className="p-5 rounded-2xl"
      style={{
        background: "var(--card)",
        border: "1px solid var(--line)",
      }}
    >
      <div
        className="text-2xl md:text-3xl font-extrabold uppercase mb-1"
        style={{
          fontFamily: "var(--font-archivo), sans-serif",
          color: "var(--ink)",
        }}
      >
        {value}
      </div>
      <div className="text-xs font-semibold" style={{ color: "var(--ink2)" }}>
        {label}
      </div>
    </div>
  );
}
