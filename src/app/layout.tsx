import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import OrganizationJsonLd from "@/components/seo/organization-json-ld";
import { CartProvider } from "@/hooks/use-cart";

import { Toaster } from "sonner";
import PageTracker from "@/components/analytics/page-tracker";
import "./globals.css";
import FloatingShopButton from "@/components/layout/floating-shop-button";
import SmoothScroll from "@/components/animation/smooth-scroll";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import TawkChat from "@/components/layout/tawk-chat";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Bazooka Bagz | Waxed Canvas Bags — Built in Dhaka",
  description:
    "Shop waxed canvas bags, backpacks, totes and accessories from Bazooka Bagz. Handmade in Dhaka with brass hardware.",
  metadataBase: new URL(
    process.env.SITE_URL || "https://bazookabagz.com",
  ),
  verification: {
    other: {
      "msvalidate.01": "3CAFD91A2D6622F67206FBEA74D07D1B",
    },
  },
  openGraph: {
    title: "Bazooka Bagz | Waxed Canvas Bags",
    description:
      "Shop waxed canvas bags, backpacks, totes and accessories. Handmade in Dhaka.",
    type: "website",
    siteName: "Bazooka Bagz",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bazooka Bagz",
    description: "Waxed canvas bags handmade in Dhaka with brass hardware.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SmoothScroll>
          <OrganizationJsonLd />
          <PageTracker />

          <CartProvider>{children}</CartProvider>

          <FloatingShopButton />
        </SmoothScroll>
        <Toaster
          position="bottom-center"
          theme="light"
          toastOptions={{
            style: {
              background: "var(--card)",
              border: "1px solid var(--line)",
              color: "var(--ink)",
              boxShadow: "var(--shadow)",
            },
          }}
        />
        <TawkChat />
        <Analytics />

        <SpeedInsights />
      </body>
    </html>
  );
}
