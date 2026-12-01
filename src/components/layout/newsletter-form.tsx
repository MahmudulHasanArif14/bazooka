"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Mail, Loader2, Check } from "lucide-react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [justSubscribed, setJustSubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return toast.error("Please enter a valid email");
    }

    setLoading(true);

    // Simulate subscription
    await new Promise((resolve) => setTimeout(resolve, 600));

    toast.success("Thanks for subscribing to Bazooka Bagz!");
    setJustSubscribed(true);
    setEmail("");
    setLoading(false);

    setTimeout(() => setJustSubscribed(false), 2000);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div
        className="flex flex-col sm:flex-row gap-2 sm:gap-0 sm:rounded-full sm:overflow-hidden transition-all duration-300"
        style={{
          background: "var(--card)",
          border: "1px solid var(--line)",
          padding: "4px 4px 4px 16px",
        }}
      >
        {/* Email input with icon */}
        <div className="relative flex-1 flex items-center">
          <Mail
            className="w-4 h-4 pointer-events-none shrink-0"
            style={{ color: "var(--ink2)" }}
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            required
            disabled={loading || justSubscribed}
            className="w-full h-11 bg-transparent border-0 pl-3 pr-4 text-sm focus:outline-none disabled:opacity-50"
            style={{
              color: "var(--ink)",
              fontFamily: "var(--font-archivo), sans-serif",
            }}
          />
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading || justSubscribed}
          className="h-11 px-7 rounded-full text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 shrink-0 cursor-pointer active:scale-[0.97]"
          style={{
            background: justSubscribed ? "var(--green)" : "var(--ink)",
            color: justSubscribed ? "var(--onGreen)" : "var(--bg)",
            fontFamily: "var(--font-archivo), sans-serif",
            letterSpacing: "0.05em",
            border: "none",
          }}
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Joining...</span>
            </>
          ) : justSubscribed ? (
            <>
              <Check className="w-3.5 h-3.5" strokeWidth={3} />
              <span>Subscribed</span>
            </>
          ) : (
            <span>Subscribe</span>
          )}
        </button>
      </div>

      {/* Hint text */}
      <p
        className="text-xs mt-3 text-center sm:text-left"
        style={{ color: "var(--ink2)" }}
      >
        Sign up for new releases, Dhaka workshop dispatches and member-only drops.
      </p>
    </form>
  );
}
