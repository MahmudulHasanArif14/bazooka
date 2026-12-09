import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Tag } from "lucide-react";
import FadeIn from "@/components/animation/fade-in";
import StaggerChildren from "@/components/animation/stagger-children";

interface PromoOffer {
  id: string;
  badge_text: string | null;
  title: string;
  subtitle: string | null;
  description: string | null;
  promo_code: string | null;
  cta_text: string;
  cta_link: string;
  image_url: string | null;
  bg_color: string;
  text_color: string;
}

export default function PromoOffersSection({ offers }: { offers: PromoOffer[] }) {
  if (!offers || offers.length === 0) return null;

  return (
    <section
      style={{
        maxWidth: 1440,
        margin: "0 auto",
        padding: "clamp(56px, 8vw, 112px) clamp(16px, 4vw, 56px) 0",
      }}
    >
      <FadeIn y={30}>
        <h2
          className="uppercase mb-7"
          style={{
            fontWeight: 800,
            fontStretch: "125%",
            fontSize: "clamp(30px, 3.6vw, 52px)",
            lineHeight: 1,
            letterSpacing: "-0.035em",
            color: "var(--ink)",
          }}
        >
          Offers &amp; Promotions
        </h2>
      </FadeIn>

      <StaggerChildren
        stagger={0.1}
        y={28}
        className={`grid gap-5 ${
          offers.length === 1
            ? "grid-cols-1"
            : offers.length === 2
            ? "grid-cols-1 md:grid-cols-2"
            : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        }`}
        selector=":scope > a"
      >
        {offers.map((offer) => (
          <Link
            key={offer.id}
            href={offer.cta_link}
            className="group relative flex flex-col justify-end overflow-hidden transition-transform duration-300 hover:-translate-y-1"
            style={{
              borderRadius: 24,
              minHeight: 420,
              background: offer.bg_color,
              color: offer.text_color,
              textDecoration: "none",
            }}
          >
            {/* Background image */}
            {offer.image_url && (
              <Image
                src={offer.image_url}
                alt={offer.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            )}

            {/* Gradient overlay */}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to top, ${offer.bg_color}F0 0%, ${offer.bg_color}90 40%, ${offer.bg_color}20 100%)`,
              }}
            />

            {/* Badge in top-left */}
            {offer.badge_text && (
              <div className="absolute top-5 left-5">
                <span
                  style={{
                    display: "inline-block",
                    padding: "5px 12px",
                    borderRadius: 999,
                    font: "700 11px Archivo,sans-serif",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    background: offer.text_color,
                    color: offer.bg_color,
                  }}
                >
                  {offer.badge_text}
                </span>
              </div>
            )}

            {/* Content */}
            <div className="relative z-10 flex flex-col gap-3" style={{ padding: "24px 24px 28px" }}>
              <h3
                className="uppercase"
                style={{
                  font: "800 clamp(28px, 3.5vw, 44px) Archivo,sans-serif",
                  fontStretch: "125%",
                  lineHeight: 0.95,
                  letterSpacing: "-0.03em",
                  color: offer.text_color,
                }}
              >
                {offer.title}
              </h3>

              {offer.subtitle && (
                <p
                  style={{
                    font: "600 15px Archivo,sans-serif",
                    color: offer.text_color,
                    opacity: 0.85,
                  }}
                >
                  {offer.subtitle}
                </p>
              )}

              {offer.description && (
                <p
                  style={{
                    font: "400 14px/1.5 Archivo,sans-serif",
                    color: offer.text_color,
                    opacity: 0.75,
                    maxWidth: 320,
                  }}
                >
                  {offer.description}
                </p>
              )}

              <div className="flex items-center gap-3 mt-1 flex-wrap">
                {offer.promo_code && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "5px 10px",
                      borderRadius: 8,
                      font: "700 13px monospace",
                      background: `${offer.text_color}20`,
                      border: `1px solid ${offer.text_color}40`,
                      color: offer.text_color,
                    }}
                  >
                    <Tag style={{ width: 12, height: 12 }} />
                    {offer.promo_code}
                  </span>
                )}

                <span
                  className="inline-flex items-center gap-2 transition-gap duration-200 group-hover:gap-3"
                  style={{
                    font: "700 14px Archivo,sans-serif",
                    color: offer.text_color,
                  }}
                >
                  {offer.cta_text}
                  <ArrowRight style={{ width: 16, height: 16, transition: "transform 0.2s", transform: "translateX(0)" }} className="group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </StaggerChildren>
    </section>
  );
}
