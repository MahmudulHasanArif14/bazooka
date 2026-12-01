import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import ResetPasswordForm from "./reset-password-form";

export const metadata = {
  title: "Reset Password | Bazooka Bagz",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{
    code?: string;
    error?: string;
    error_description?: string;
  }>;
}) {
  const supabase = await createClient();
  const params = await searchParams;

  if (params.error) {
    return (
      <Suspense fallback={null}>
        <ResetPasswordForm
          initialError={params.error}
          errorDescription={params.error_description}
        />
      </Suspense>
    );
  }

  if (params.code) {
    const { error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(params.code);

    if (exchangeError) {
      return (
        <Suspense fallback={null}>
          <ResetPasswordForm
            initialError="exchange_failed"
            errorDescription={exchangeError.message}
          />
        </Suspense>
      );
    }

    redirect("/reset-password");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <Suspense fallback={null}>
        <ResetPasswordForm initialError="no_session" />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
