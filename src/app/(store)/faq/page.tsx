import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageSquare, Mail, Sparkles, Plus } from "lucide-react";
import FadeIn from "@/components/animation/fade-in";
import StaggerChildren from "@/components/animation/stagger-children";

export const metadata: Metadata = {
  title: "FAQ | Bazooka Bagz",
  description:
    "Frequently asked questions about orders, shipping, and returns at Bazooka Bagz.",
  alternates: { canonical: "/faq" },
};

const faqs = [
  {
    q: "How long does delivery take?",
    a: "Standard delivery takes 3-5 business days across Bangladesh. Remote areas may take an additional 1-2 days.",
  },
  {
    q: "Do you offer Cash on Delivery?",
    a: "Yes! We offer Cash on Delivery on all orders. Pay when your order arrives — no advance payment required.",
  },
  {
    q: "Is delivery free?",
    a: "Delivery is free on orders over Tk5000. Below that, a flat delivery charge of Tk100 applies.",
  },
  {
    q: "How do I track my order?",
    a: "You can track your order anytime by entering your order number (BAZOOKA-2026-XXXXXX) on our Track Order page.",
  },
  {
    q: "What is your return policy?",
    a: "You can return any product within 7 days of delivery if it's unused and in its original packaging with tags attached.",
  },
  {
    q: "How long do refunds take?",
    a: "Refunds are processed within 5-7 business days after we receive and inspect the returned item.",
  },
  {
    q: "Do you ship outside Bangladesh?",
    a: "Currently we only deliver within Bangladesh. For international orders, please contact us and we'll see what we can do.",
  },
  {
    q: "How can I contact you?",
    a: "Email us at hello@bazookabagz.com or call us at +880 1700-000000. We reply within 24 hours.",
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <div className="max-w-3xl mx-auto px-4 py-20 md:py-28">
        {/* ============================================================ */}
        {/* HERO */}
        {/* ============================================================ */}
        <FadeIn y={20}>
          <div className="text-center mb-14 md:mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6" style={{ background: "var(--card)", border: "1px solid var(--line)" }}>
              <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--mustard)" }} />
              <span className="text-[10px] uppercase tracking-[0.25em]" style={{ color: "var(--ink2)" }}>
                Support
              </span>
            </div>

            <h1
              className="text-4xl md:text-6xl font-bold tracking-tight mb-4"
            >
              Frequently Asked
            </h1>

            <p className="max-w-xl mx-auto leading-relaxed text-base md:text-lg" style={{ color: "var(--ink2)" }}>
              Everything you need to know about ordering from Bazooka Bagz.
            </p>
          </div>
        </FadeIn>

        {/* ============================================================ */}
        {/* FAQ LIST */}
        {/* ============================================================ */}
        <StaggerChildren
          stagger={0.06}
          y={20}
          className="space-y-3"
          selector=":scope > details"
        >
          {faqs.map((faq, i) => (
            <details
              key={i}
              className="group rounded-2xl overflow-hidden transition-all duration-150"
              style={{ background: "var(--card)", border: "1px solid var(--line)" }}
            >
              <summary className="list-none cursor-pointer p-5 md:p-6 flex items-center justify-between gap-4">
                <span className="font-medium text-sm md:text-base pr-2 leading-snug">
                  {faq.q}
                </span>
                <span className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 group-open:rotate-45" style={{ background: "var(--bg2)", border: "1px solid var(--line)" }}>
                  <Plus className="w-4 h-4" />
                </span>
              </summary>

              <div className="px-5 md:px-6 pb-5 md:pb-6 pt-0">
                <div className="border-t pt-4" style={{ borderColor: "var(--line)" }}>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--ink2)" }}>
                    {faq.a}
                  </p>
                </div>
              </div>
            </details>
          ))}
        </StaggerChildren>

        {/* ============================================================ */}
        {/* STILL NEED HELP */}
        {/* ============================================================ */}
        <FadeIn y={30} delay={0.4}>
          <div className="mt-14 rounded-2xl p-8 text-center" style={{ background: "var(--card)", border: "1px solid var(--line)" }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-5" style={{ background: "color-mix(in srgb, var(--brown) 12%, transparent)", border: "1px solid var(--line)" }}>
                <MessageSquare className="w-5 h-5" style={{ color: "var(--brown)" }} />
              </div>

              <h2 className="text-xl md:text-2xl font-bold mb-2">
                Still need help?
              </h2>
              <p className="max-w-md mx-auto mb-6 leading-relaxed" style={{ color: "var(--ink2)" }}>
                Can&apos;t find what you&apos;re looking for? Our team is one message
                away.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/contact"
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-xs tracking-[0.2em] font-medium transition-all duration-150 active:scale-[0.97]"
                  style={{ background: "var(--ink)", color: "var(--bg)" }}
                >
                  <Mail className="w-3.5 h-3.5" />
                  CONTACT US
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </Link>
                <Link
                  href="/track-order"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-xs tracking-[0.2em] font-medium transition-all duration-150 active:scale-[0.97] hover:opacity-80"
                  style={{ border: "1px solid var(--line)", color: "var(--ink)" }}
                >
                  TRACK ORDER
                </Link>
              </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
