"use client";

import Link from "next/link";
import { useState } from "react";
import { login, signInWithGoogle } from "@/actions/auth";
import { toast } from "sonner";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    setLoading(true);
    setError("");
    const result = await login(formData);
    if (result?.error) {
      setError(result.error);
      toast.error(result.error);
    }
    setLoading(false);
  };

  const handleGoogle = async () => {
    setLoading(true);
    const result = await signInWithGoogle();
    if (result?.error) toast.error(result.error);
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-7">
      {/* Heading */}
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
          Welcome back
        </h1>
        <p style={{ font: "400 15px/1.5 var(--font-archivo), sans-serif", color: "var(--ink2)" }}>
          Sign in to your Bazooka Bagz account
        </p>
      </div>

      {/* Form card */}
      <form
        action={handleSubmit}
        className="flex flex-col gap-4"
        style={{
          background: "var(--card)",
          border: "1px solid var(--line)",
          borderRadius: 24,
          padding: "clamp(24px, 5vw, 36px)",
        }}
      >
        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="email"
            style={{
              font: "600 13px var(--font-archivo), sans-serif",
              letterSpacing: "0.01em",
              color: "var(--ink)",
            }}
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            disabled={loading}
            placeholder="you@example.com"
            style={{
              height: 48,
              padding: "0 16px",
              borderRadius: 12,
              border: "1px solid var(--line)",
              background: "var(--bg)",
              color: "var(--ink)",
              font: "400 15px var(--font-archivo), sans-serif",
              outline: "none",
              transition: "border-color 150ms ease-out",
              opacity: loading ? 0.5 : 1,
            }}
            onFocus={(e) =>
              (e.currentTarget.style.borderColor = "var(--brown)")
            }
            onBlur={(e) =>
              (e.currentTarget.style.borderColor = "var(--line)")
            }
          />
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              style={{
                font: "600 13px var(--font-archivo), sans-serif",
                letterSpacing: "0.01em",
                color: "var(--ink)",
              }}
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              style={{
                font: "500 13px var(--font-archivo), sans-serif",
                color: "var(--ink2)",
                textDecoration: "none",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = "var(--brown)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "var(--ink2)")
              }
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            required
            disabled={loading}
            placeholder="••••••••"
            style={{
              height: 48,
              padding: "0 16px",
              borderRadius: 12,
              border: "1px solid var(--line)",
              background: "var(--bg)",
              color: "var(--ink)",
              font: "400 15px var(--font-archivo), sans-serif",
              outline: "none",
              transition: "border-color 150ms ease-out",
              opacity: loading ? 0.5 : 1,
            }}
            onFocus={(e) =>
              (e.currentTarget.style.borderColor = "var(--brown)")
            }
            onBlur={(e) =>
              (e.currentTarget.style.borderColor = "var(--line)")
            }
          />
        </div>

        {/* Error */}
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

        {/* Sign in button */}
        <button
          type="submit"
          disabled={loading}
          className="transition-transform duration-150 active:scale-[0.97]"
          style={{
            height: 52,
            borderRadius: 999,
            border: "none",
            background: loading ? "var(--line)" : "var(--ink)",
            color: "var(--bg)",
            font: "700 14px/1 var(--font-archivo), sans-serif",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            cursor: loading ? "not-allowed" : "pointer",
            marginTop: 4,
          }}
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>

        {/* Divider */}
        <div className="relative flex items-center gap-3 py-1">
          <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
          <span
            style={{
              font: "500 12px var(--font-archivo), sans-serif",
              color: "var(--ink2)",
              letterSpacing: "0.08em",
            }}
          >
            OR
          </span>
          <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
        </div>

        {/* Google */}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="flex items-center justify-center gap-2.5 transition-transform duration-150 active:scale-[0.97]"
          style={{
            height: 52,
            borderRadius: 999,
            border: "1px solid var(--line)",
            background: "var(--bg)",
            color: "var(--ink)",
            font: "600 14px var(--font-archivo), sans-serif",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.5 : 1,
          }}
        >
          <svg className="w-[18px] h-[18px] flex-shrink-0" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continue with Google
        </button>
      </form>

      {/* Sign up link */}
      <p
        className="text-center"
        style={{ font: "400 14px var(--font-archivo), sans-serif", color: "var(--ink2)" }}
      >
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          style={{
            fontWeight: 700,
            color: "var(--brown)",
            textDecoration: "underline",
            textUnderlineOffset: 3,
          }}
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
