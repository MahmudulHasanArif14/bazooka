import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  User,
  Lock,
  AlertTriangle,
} from "lucide-react";
import ProfileForm from "./profile-form";
import PasswordForm from "./password-form";
import FadeIn from "@/components/animation/fade-in";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirect=/account/profile");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const isGoogleUser =
    user.app_metadata?.provider === "google" ||
    user.app_metadata?.providers?.includes("google");

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="relative max-w-2xl mx-auto px-4 py-12 md:py-16 space-y-6">
        {/* ============================================================ */}
        {/* BACK LINK */}
        {/* ============================================================ */}
        <FadeIn y={10}>
          <Link
            href="/account"
            className="inline-flex items-center gap-1 text-sm text-[var(--ink2)] hover:text-[var(--ink)] transition group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition" />
            Back to account
          </Link>
        </FadeIn>

        {/* ============================================================ */}
        {/* HEADER */}
        {/* ============================================================ */}
        <FadeIn y={20}>
          <div className="border-b border-[var(--line)] pb-8">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--ink2)] mb-3">
              Account
            </p>
            <h1
              className="text-4xl md:text-5xl font-bold tracking-tight mb-3"
            >
              Profile Settings
            </h1>
            <p className="text-[var(--ink2)]">Update your personal information</p>
          </div>
        </FadeIn>

        {/* ============================================================ */}
        {/* BASIC INFO */}
        {/* ============================================================ */}
        <FadeIn y={20} delay={0.1}>
          <SectionHeading
            icon={User}
            accent="cyan"
            title="Personal Information"
          />
          <ProfileForm
            profile={{
              full_name: profile?.full_name || "",
              email: user.email || "",
              phone: profile?.phone || "",
            }}
          />
        </FadeIn>

        {/* ============================================================ */}
        {/* PASSWORD */}
        {/* ============================================================ */}
        <FadeIn y={20} delay={0.2}>
          <SectionHeading icon={Lock} accent="blue" title="Password" />
          {!isGoogleUser ? (
            <PasswordForm />
          ) : (
            <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 shrink-0 rounded-lg bg-[var(--bg2)] border border-[var(--line)] flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-[var(--green)]" />
                </div>
                <div>
                  <p className="font-medium text-[var(--ink)] text-sm">
                    Password managed by Google
                  </p>
                  <p className="text-xs text-[var(--ink2)] mt-1 leading-relaxed">
                    You signed in with Google. Password changes are handled
                    through your Google account.
                  </p>
                </div>
              </div>
            </div>
          )}
        </FadeIn>

        {/* ============================================================ */}
        {/* DANGER ZONE */}
        {/* ============================================================ */}
        <FadeIn y={20} delay={0.3}>
          <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-red-500/10 blur-3xl pointer-events-none" />

            <div className="relative">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 shrink-0 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                </div>
                <h2 className="text-lg font-bold text-red-300">Danger Zone</h2>
              </div>

              <p className="text-sm text-red-400/80 mb-5 leading-relaxed">
                Deleting your account is permanent and cannot be undone. All
                your data will be removed from our servers.
              </p>

              <button
                type="button"
                disabled
                className="text-xs bg-red-500/10 border border-red-500/30 text-red-300 px-5 py-2.5 rounded-lg opacity-60 cursor-not-allowed"
                title="Contact support to delete your account"
              >
                DELETE ACCOUNT
              </button>

              <p className="text-xs text-red-400/60 mt-3">
                To delete your account, please contact support.
              </p>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

/* ============================================================ */
/* Section Heading                                               */
/* ============================================================ */
function SectionHeading({
  icon: Icon,
  accent,
  title,
}: {
  icon: any;
  accent: "cyan" | "blue";
  title: string;
}) {
  const accents = {
    cyan: {
      bg: "bg-[var(--bg2)]",
      border: "border-[var(--line)]",
      text: "text-[var(--green)]",
    },
    blue: {
      bg: "bg-[var(--bg2)]",
      border: "border-[var(--line)]",
      text: "text-[var(--brown)]",
    },
  };
  const colors = accents[accent];

  return (
    <div className="flex items-center gap-3 mb-4">
      <div
        className={`w-10 h-10 shrink-0 rounded-lg ${colors.bg} border ${colors.border} flex items-center justify-center`}
      >
        <Icon className={`w-4 h-4 ${colors.text}`} />
      </div>
      <h2 className="text-lg md:text-xl font-bold text-[var(--ink)]">{title}</h2>
    </div>
  );
}
