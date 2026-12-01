import type { Metadata } from "next";
import Header from "@/components/layout/header";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Forgot Password | Bazooka Bagz",
  description: "Reset your Bazooka Bagz account password.",
};

export default function ForgotPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <Header />

      <div className="flex flex-1">
        {/* ── LEFT BRAND PANEL (desktop only) ── */}
        <div
          className="hidden lg:flex flex-col justify-between relative overflow-hidden"
          style={{
            width: "52%",
            background: "var(--brown)",
            minHeight: "calc(100vh - 64px)",
          }}
        >
          {/* Giant watermark word */}
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center select-none pointer-events-none"
            style={{
              fontWeight: 800,
              fontStretch: "62%",
              fontSize: "clamp(100px, 14vw, 220px)",
              lineHeight: 1,
              letterSpacing: "-0.02em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.055)",
              whiteSpace: "nowrap",
            }}
          >
            BAZOOKA
          </div>

          {/* Brand text */}
          <div style={{ padding: "clamp(32px, 5vw, 60px)" }}>
            <p
              style={{
                fontWeight: 700,
                fontSize: 11,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "var(--mustard)",
                marginBottom: 16,
              }}
            >
              Bazooka Bagz™
            </p>
            <h2
              className="uppercase"
              style={{
                fontWeight: 800,
                fontStretch: "125%",
                fontSize: "clamp(32px, 4vw, 56px)",
                lineHeight: 0.96,
                letterSpacing: "-0.035em",
                color: "var(--mustard)",
              }}
            >
              Carry loud.
              <br />
              Every day.
            </h2>
            <p
              style={{
                marginTop: 20,
                font: "400 15px/1.6 var(--font-archivo), sans-serif",
                color: "rgba(246,239,230,0.6)",
                maxWidth: 320,
              }}
            >
              Waxed canvas bags and solid brass hardware — built in our Dhaka
              workshop.
            </p>
          </div>

          {/* Product image */}
          <div
            className="relative"
            style={{
              height: "clamp(340px, 55%, 560px)",
              marginLeft: "auto",
              width: "88%",
            }}
          >
            <Image
              src="/Product Model with 3D Bazooka Bagz.png"
              alt="Bazooka Bagz model"
              fill
              className="object-contain object-bottom"
              sizes="(max-width: 1440px) 46vw, 660px"
              priority
            />
          </div>
        </div>

        {/* ── RIGHT FORM PANEL ── */}
        <div
          className="flex flex-1 items-center justify-center px-4 py-10 lg:py-16"
          style={{ background: "var(--bg)" }}
        >
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
