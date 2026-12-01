"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { requestPasswordReset } from "@/actions/password-reset";
import { toast } from "sonner";
import { gsap } from "gsap";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const cardRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.fromTo(
      cardRef.current,
      { opacity: 0, y: 25 },
      { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
    );
  }, []);

  useEffect(() => {
    if (!success || !successRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.fromTo(
      successRef.current,
      { opacity: 0, y: 15, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.out" },
    );
  }, [success]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData();
    formData.append("email", email);

    try {
      const result = await requestPasswordReset(formData);
      if (result.success) {
        setSuccess(true);
        toast.success("Reset link sent");
      } else {
        setError(result.error || "Something went wrong");
        toast.error(result.error || "Failed to send reset email");
      }
    } catch {
      setError("Something went wrong. Please try again.");
      toast.error("Failed to send reset email");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (disabled: boolean): React.CSSProperties => ({
    height: 48,
    padding: "0 16px",
    borderRadius: 12,
    border: "1px solid var(--line)",
    background: "var(--bg)",
    color: "var(--ink)",
    font: "400 15px var(--font-archivo), sans-serif",
    outline: "none",
    transition: "border-color 150ms ease-out",
    opacity: disabled ? 0.5 : 1,
    width: "100%",
  });

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) =>
    (e.currentTarget.style.borderColor = "var(--brown)");
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) =>
    (e.currentTarget.style.borderColor = "var(--line)");

  /* ── SUCCESS ── */

  if (success) {
    return (
      <div ref={successRef} className="flex flex-col gap-7">
        <div className="flex flex-col gap-1.5">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-2"
            style={{
              background: "rgba(var(--green-rgb, 74,124,74), 0.1)",
              border: "1px solid var(--line)",
              color: "var(--green)",
            }}
          >
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h1
            className="uppercase"
            style={{
              fontWeight: 800,
              fontStretch: "125%",
              fontSize: "clamp(28px, 5vw, 38px)",
              lineHeight: 0.98,
              letterSpacing: "-0.035em",
              color: "var(--ink)",
            }}
          >
            Check your inbox
          </h1>
          <p
            style={{
              font: "400 15px/1.5 var(--font-archivo), sans-serif",
              color: "var(--ink2)",
            }}
          >
            We sent a password reset link to:
          </p>
          <p
            className="break-all"
            style={{
              font: "600 15px var(--font-archivo), sans-serif",
              color: "var(--ink)",
            }}
          >
            {email}
          </p>
        </div>

        <div
          className="flex flex-col gap-3"
          style={{
            background: "var(--card)",
            border: "1px solid var(--line)",
            borderRadius: 24,
            padding: "clamp(24px, 5vw, 36px)",
          }}
        >
          <div
            className="rounded-xl p-4"
            style={{
              background: "var(--bg)",
              border: "1px solid var(--line)",
            }}
          >
            <p
              style={{
                font: "400 13px/1.6 var(--font-archivo), sans-serif",
                color: "var(--ink2)",
              }}
            >
              If you don't see the email within a few minutes, check your spam
              or junk folder.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setSuccess(false);
              setEmail("");
            }}
            className="transition-transform duration-150 active:scale-[0.97] flex items-center justify-center"
            style={{
              height: 52,
              borderRadius: 999,
              border: "1px solid var(--line)",
              background: "var(--bg)",
              color: "var(--ink)",
              font: "600 14px/1 var(--font-archivo), sans-serif",
              cursor: "pointer",
            }}
          >
            Try another email
          </button>

          <Link
            href="/login"
            className="transition-transform duration-150 active:scale-[0.97] flex items-center justify-center"
            style={{
              height: 52,
              borderRadius: 999,
              background: "var(--ink)",
              color: "var(--bg)",
              font: "700 14px/1 var(--font-archivo), sans-serif",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  /* ── FORM ── */

  const isDisabled = loading || !email;

  return (
    <div ref={cardRef} className="flex flex-col gap-7">
      <div className="flex flex-col gap-1.5">
        <p
          style={{
            fontWeight: 700,
            fontSize: 11,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "var(--mustard)",
            marginBottom: 8,
          }}
        >
          Account Recovery
        </p>
        <h1
          className="uppercase"
          style={{
            fontWeight: 800,
            fontStretch: "125%",
            fontSize: "clamp(28px, 5vw, 38px)",
            lineHeight: 0.98,
            letterSpacing: "-0.035em",
            color: "var(--ink)",
          }}
        >
          Forgot password?
        </h1>
        <p
          style={{
            font: "400 15px/1.5 var(--font-archivo), sans-serif",
            color: "var(--ink2)",
          }}
        >
          Enter your email and we'll send you a secure reset link.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4"
        style={{
          background: "var(--card)",
          border: "1px solid var(--line)",
          borderRadius: 24,
          padding: "clamp(24px, 5vw, 36px)",
        }}
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="email"
            style={{
              font: "600 13px var(--font-archivo), sans-serif",
              letterSpacing: "0.01em",
              color: "var(--ink)",
            }}
          >
            Email Address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            disabled={loading}
            autoComplete="email"
            style={inputStyle(loading)}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
        </div>

        {error && (
          <p
            style={{
              font: "500 13px var(--font-archivo), sans-serif",
              color: "#C0392B",
              background: "rgba(192,57,43,0.08)",
              border: "1px solid rgba(192,57,43,0.2)",
              borderRadius: 10,
              padding: "10px 14px",
            }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isDisabled}
          className="transition-transform duration-150 active:scale-[0.97] flex items-center justify-center gap-2"
          style={{
            height: 52,
            borderRadius: 999,
            border: "none",
            background: isDisabled ? "var(--line)" : "var(--ink)",
            color: "var(--bg)",
            font: "700 14px/1 var(--font-archivo), sans-serif",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            cursor: isDisabled ? "not-allowed" : "pointer",
            marginTop: 4,
          }}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Sending…
            </>
          ) : (
            "Send Reset Link"
          )}
        </button>
      </form>

      <p
        className="text-center"
        style={{
          font: "400 14px var(--font-archivo), sans-serif",
          color: "var(--ink2)",
        }}
      >
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5"
          style={{
            fontWeight: 700,
            color: "var(--brown)",
            textDecoration: "underline",
            textUnderlineOffset: 3,
          }}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
