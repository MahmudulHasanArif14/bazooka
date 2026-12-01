"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface HeroProps {
  headline1: string;
  headline2: string;
  description: string;
  cta1Text: string;
  cta1Url: string;
  cta2Text: string;
  cta2Url: string;
  bgWord: string;
  heroImage: string;
}

export default function SplitHeroClient({
  headline1,
  headline2,
  description,
  cta1Text,
  cta1Url,
  cta2Text,
  cta2Url,
  bgWord,
  heroImage,
}: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!sectionRef.current) return;

    let ctx: { revert: () => void } | undefined;

    (async () => {
      const { gsap } = await import("gsap");

      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.fromTo(
          "[data-hero-headline]",
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.6 },
        )
          .fromTo(
            "[data-hero-desc]",
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.6 },
            "-=0.3",
          )
          .fromTo(
            "[data-hero-ctas]",
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5 },
            "-=0.3",
          )
          .fromTo(
            "[data-hero-image]",
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 1.1, ease: "power3.out" },
            "-=0.6",
          )
          .fromTo(
            "[data-hero-badge]",
            { opacity: 0, scale: 0.8, rotate: -30 },
            { opacity: 1, scale: 1, rotate: -16, duration: 0.5 },
            "-=0.5",
          )
          .fromTo(
            "[data-hero-stats]",
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5 },
            "-=0.3",
          );
      }, sectionRef);
    })();

    return () => {
      if (ctx) ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden"
      style={{
        maxWidth: 1440,
        margin: "0 auto",
        minHeight: "max(680px, min(880px, calc(100vh - 40px)))",
      }}
    >
      {/* Background word */}
      <div
        aria-hidden="true"
        className="absolute top-2 left-0 right-0 text-center select-none z-0 hidden md:block"
        style={{
          fontWeight: 800,
          fontStretch: "62%",
          fontSize: "clamp(120px, 18vw, 280px)",
          lineHeight: 0.82,
          letterSpacing: "-0.01em",
          textTransform: "uppercase" as const,
          whiteSpace: "nowrap" as const,
          background: "linear-gradient(180deg, var(--bgtext) 35%, rgba(255,255,255,0) 92%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        {bgWord}
      </div>

      {/* Mobile background word */}
      <div
        aria-hidden="true"
        className="text-center select-none md:hidden"
        style={{
          fontWeight: 800,
          fontStretch: "62%",
          fontSize: "clamp(60px, 20vw, 120px)",
          lineHeight: 0.82,
          textTransform: "uppercase" as const,
          whiteSpace: "nowrap" as const,
          background: "linear-gradient(180deg, var(--bgtext) 30%, rgba(255,255,255,0) 95%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          marginTop: 8,
        }}
      >
        {bgWord}
      </div>

      {/* ===== DESKTOP LAYOUT ===== */}
      <div className="hidden md:block">
        {/* Center image */}
        <div
          className="absolute z-[1]"
          style={{
            left: "50%",
            bottom: 0,
            transform: "translateX(-50%)",
            width: "44%",
            height: "90%",
          }}
          data-hero-image
        >
          <Image
            src={heroImage}
            alt="Hero product"
            fill
            sizes="(max-width: 1440px) 44vw, 630px"
            className="object-contain object-bottom"
            priority
            fetchPriority="high"
          />
        </div>

        {/* Left column — text + CTAs */}
        <div
          className="absolute z-[2] flex flex-col items-start gap-5"
          style={{
            top: "34%",
            left: "clamp(16px, 4vw, 56px)",
            maxWidth: "36%",
          }}
        >
          <h1
            data-hero-headline
            style={{
              margin: 0,
              fontWeight: 800,
              fontStretch: "125%",
              fontSize: "clamp(44px, 5.3vw, 82px)",
              lineHeight: 0.98,
              letterSpacing: "-0.035em",
              textTransform: "uppercase" as const,
              color: "var(--ink)",
            }}
          >
            <span className="block">{headline1}</span>
            <span className="block">{headline2}</span>
          </h1>

          <p
            data-hero-desc
            style={{
              margin: 0,
              font: "400 17px/1.55 var(--font-archivo), sans-serif",
              color: "var(--ink2)",
              maxWidth: 400,
            }}
          >
            {description}
          </p>

          <div className="flex gap-2.5 flex-wrap" data-hero-ctas>
            <Link
              href={cta1Url}
              className="flex items-center gap-2.5 transition-transform duration-150 active:scale-[0.97]"
              style={{
                height: 52,
                padding: "0 26px",
                borderRadius: 999,
                background: "var(--ink)",
                color: "var(--bg)",
                font: "600 15px var(--font-archivo), sans-serif",
              }}
            >
              {cta1Text}
              <ArrowRight className="w-[18px] h-[18px]" />
            </Link>
            <Link
              href={cta2Url}
              className="transition-transform duration-150 active:scale-[0.97]"
              style={{
                height: 52,
                padding: "0 24px",
                borderRadius: 999,
                border: "1px solid var(--line)",
                background: "var(--card)",
                color: "var(--ink)",
                font: "600 15px var(--font-archivo), sans-serif",
                display: "flex",
                alignItems: "center",
              }}
            >
              {cta2Text}
            </Link>
          </div>
        </div>

        {/* Brown card — bottom left */}
        <div
          className="absolute z-[2]"
          style={{
            bottom: 32,
            left: "clamp(16px, 4vw, 56px)",
            width: 270,
            padding: "22px 24px",
            borderRadius: 16,
            background: "var(--brown)",
            color: "var(--mustard)",
            fontWeight: 800,
            fontSize: 24,
            fontStretch: "125%",
            lineHeight: 1,
            textTransform: "uppercase" as const,
            letterSpacing: "-0.02em",
          }}
        >
          Made in Dhaka.
          <br />
          Carried everywhere.
        </div>

        {/* Shop now badge */}
        <button
          data-hero-badge
          className="absolute z-[3] grid place-items-center text-center transition-transform duration-300 hover:rotate-[-4deg] hover:scale-105"
          style={{
            top: "40%",
            right: "clamp(16px, 4vw, 56px)",
            width: 120,
            height: 120,
            borderRadius: "50%",
            background: "var(--brown)",
            border: "3px dashed var(--mustard)",
            outline: "6px solid var(--brown)",
            color: "var(--mustard)",
            fontWeight: 800,
            fontSize: 19,
            fontStretch: "125%",
            lineHeight: 1,
            cursor: "pointer",
            transform: "rotate(-16deg)",
          }}
          onClick={() => (window.location.href = cta1Url)}
        >
          Shop
          <br />
          now
        </button>

        {/* Right column — stats */}
        <dl
          data-hero-stats
          className="absolute z-[2]"
          style={{
            top: "54%",
            right: "clamp(16px, 4vw, 56px)",
            margin: 0,
            display: "grid",
            gridTemplateColumns: "auto auto",
            gap: "22px 40px",
          }}
        >
          <div>
            <dt
              style={{
                fontWeight: 800,
                fontSize: 30,
                fontStretch: "125%",
                lineHeight: 1,
                letterSpacing: "-0.03em",
              }}
            >
              4.8/5
            </dt>
            <dd
              style={{
                margin: "6px 0 0",
                font: "500 14px var(--font-archivo), sans-serif",
                color: "var(--ink2)",
              }}
            >
              From 2,300 reviews
            </dd>
          </div>
          <div>
            <dt
              style={{
                fontWeight: 800,
                fontSize: 30,
                fontStretch: "125%",
                lineHeight: 1,
                letterSpacing: "-0.03em",
              }}
            >
              30 days
            </dt>
            <dd
              style={{
                margin: "6px 0 0",
                font: "500 14px var(--font-archivo), sans-serif",
                color: "var(--ink2)",
              }}
            >
              Free returns
            </dd>
          </div>
        </dl>

        {/* Green arch card */}
        <div
          className="absolute z-[2] flex flex-col items-center overflow-hidden"
          style={{
            bottom: 0,
            right: "clamp(16px, 4vw, 56px)",
            width: 290,
            height: 300,
            borderRadius: "145px 145px 0 0",
            background: "var(--green)",
            padding: "28px 24px 22px",
          }}
        >
          <div className="relative w-[170px] h-[170px]">
            <Image
              src="/Minimalist Beige Canvas Tote Bag.png"
              alt="Tote bag"
              fill
              className="object-contain"
              sizes="170px"
            />
          </div>
          <p
            className="mt-auto text-center"
            style={{
              color: "var(--onGreen)",
              fontWeight: 800,
              fontSize: 17,
              fontStretch: "125%",
              lineHeight: 1.1,
              textTransform: "uppercase" as const,
              letterSpacing: "-0.01em",
            }}
          >
            Waxed canvas.
            <br />
            Brass hardware.
          </p>
        </div>
      </div>

      {/* ===== MOBILE LAYOUT ===== */}
      <div className="md:hidden" style={{ padding: "8px 16px 32px" }}>
        {/* Mobile hero image */}
        <div className="relative mx-auto" style={{ height: 400, marginTop: "-14vw" }} data-hero-image>
          <Image
            src={heroImage}
            alt="Hero product"
            fill
            className="object-contain"
            sizes="100vw"
            priority
          />
          {/* Mini shop-now badge */}
          <div
            className="absolute grid place-items-center text-center pointer-events-none"
            style={{
              right: 4,
              top: "28%",
              width: 88,
              height: 88,
              borderRadius: "50%",
              background: "var(--brown)",
              border: "2px dashed var(--mustard)",
              outline: "4px solid var(--brown)",
              color: "var(--mustard)",
              fontWeight: 800,
              fontSize: 14,
              fontStretch: "125%",
              lineHeight: 1,
              transform: "rotate(-16deg)",
            }}
          >
            Shop
            <br />
            now
          </div>
        </div>

        {/* Mobile headline */}
        <h1
          data-hero-headline
          style={{
            margin: "16px 0 12px",
            fontWeight: 800,
            fontStretch: "125%",
            fontSize: "clamp(34px, 10vw, 52px)",
            lineHeight: 0.98,
            letterSpacing: "-0.035em",
            textTransform: "uppercase" as const,
          }}
        >
          <span className="block">{headline1}</span>
          <span className="block">{headline2}</span>
        </h1>

        <p
          data-hero-desc
          style={{
            margin: "0 0 20px",
            font: "400 16px/1.55 var(--font-archivo), sans-serif",
            color: "var(--ink2)",
          }}
        >
          {description}
        </p>

        {/* Mobile CTAs — stacked */}
        <div className="flex flex-col gap-2.5" data-hero-ctas>
          <Link
            href={cta1Url}
            className="flex items-center justify-center transition-transform duration-150 active:scale-[0.97]"
            style={{
              height: 52,
              borderRadius: 999,
              background: "var(--ink)",
              color: "var(--bg)",
              font: "600 15px var(--font-archivo), sans-serif",
            }}
          >
            {cta1Text}
          </Link>
          <Link
            href={cta2Url}
            className="flex items-center justify-center transition-transform duration-150 active:scale-[0.97]"
            style={{
              height: 52,
              borderRadius: 999,
              border: "1px solid var(--line)",
              background: "var(--card)",
              color: "var(--ink)",
              font: "600 15px var(--font-archivo), sans-serif",
            }}
          >
            {cta2Text}
          </Link>
        </div>
      </div>
    </section>
  );
}
