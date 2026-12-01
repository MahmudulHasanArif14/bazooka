"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function ResetPasswordForm({
  initialError,
  errorDescription,
}: {
  initialError?: string;
  errorDescription?: string;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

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

  const labelStyle: React.CSSProperties = {
    font: "600 13px var(--font-archivo), sans-serif",
    letterSpacing: "0.01em",
    color: "var(--ink)",
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) =>
    (e.currentTarget.style.borderColor = "var(--brown)");
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) =>
    (e.currentTarget.style.borderColor = "var(--line)");

  if (initialError) {
    const isExpired =
      initialError === "access_denied" ||
      initialError === "otp_expired" ||
      initialError === "exchange_failed" ||
      initialError === "no_session";

    return (
      <div className="flex flex-col gap-7">
        <div className="flex flex-col gap-1.5">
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
            {isExpired ? "Link Expired" : "Invalid Link"}
          </h1>
          <p
            style={{
              font: "400 15px/1.5 var(--font-archivo), sans-serif",
              color: "var(--ink2)",
            }}
          >
            {isExpired
              ? "This reset link has expired or was already used."
              : "This reset link is invalid. Please request a new one."}
          </p>
        </div>

        <div
          className="flex flex-col gap-4"
          style={{
            background: "var(--card)",
            border: "1px solid var(--line)",
            borderRadius: 24,
            padding: "clamp(24px, 5vw, 36px)",
          }}
        >
          {errorDescription && (
            <p
              style={{
                font: "400 13px var(--font-archivo), sans-serif",
                color: "#C0392B",
                background: "rgba(192,57,43,0.08)",
                border: "1px solid rgba(192,57,43,0.2)",
                borderRadius: 10,
                padding: "10px 14px",
              }}
            >
              {decodeURIComponent(errorDescription.replace(/\+/g, " "))}
            </p>
          )}

          <Link
            href="/forgot-password"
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
            Request New Link
          </Link>

          <Link
            href="/login"
            className="text-center"
            style={{
              font: "400 14px var(--font-archivo), sans-serif",
              color: "var(--ink2)",
            }}
          >
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }
    if (password !== confirm) {
      return toast.error("Passwords do not match");
    }

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Password updated! Signing you in…");
    setTimeout(() => {
      router.push("/account");
      router.refresh();
    }, 800);
  };

  const isDisabled = loading || !password || !confirm;

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-1.5">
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
          New password
        </h1>
        <p
          style={{
            font: "400 15px/1.5 var(--font-archivo), sans-serif",
            color: "var(--ink2)",
          }}
        >
          Choose a strong password for your Bazooka Bagz account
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
        {/* New Password */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" style={labelStyle}>
            New Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              disabled={loading}
              placeholder="At least 6 characters"
              style={{ ...inputStyle(loading), paddingRight: 44 }}
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-70"
              style={{
                color: "var(--ink2)",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 4,
              }}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirm" style={labelStyle}>
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="confirm"
              type={showConfirm ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              disabled={loading}
              placeholder="Re-enter password"
              style={{ ...inputStyle(loading), paddingRight: 44 }}
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-70"
              style={{
                color: "var(--ink2)",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 4,
              }}
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Submit */}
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
              Updating…
            </>
          ) : (
            "Update Password"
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
