"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type TawkAttributes = {
  name?: string;
  email?: string;
  userId?: string;
};

interface TawkApi {
  visitor?: { name?: string; email?: string };
  onLoad?: () => void;
  setAttributes?: (
    attrs: TawkAttributes,
    callback: (error?: unknown) => void,
  ) => void;
}

declare global {
  interface Window {
    Tawk_API?: TawkApi;
    Tawk_LoadStart?: Date;
  }
}

type TawkUser = { name?: string; email?: string; id?: string };

/**
 * Tawk.to live chat widget.
 *
 * The visitor identity is resolved in the browser on purpose. This used to be
 * passed down from a `TawkChatServer` component mounted in the ROOT layout,
 * which called `cookies()` and `supabase.auth.getUser()` — that made every
 * route in the entire app dynamically rendered and added an auth round trip to
 * every single navigation, all to decorate a chat widget that loads lazily
 * anyway.
 */
export default function TawkChat() {
  const pathname = usePathname();
  const [user, setUser] = useState<TawkUser | null>(null);

  // Hide on checkout, admin, auth.
  const hidden =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register");

  // NOTE: both hooks run unconditionally. Previously the `hidden` early return
  // sat above the effect, so the hook count changed between routes — an
  // illegal conditional hook call that React throws on during navigation.
  useEffect(() => {
    if (hidden) return;
    let active = true;

    (async () => {
      try {
        const { createClient } = await import("@/lib/supabase/client");
        const {
          data: { user: authUser },
        } = await createClient().auth.getUser();

        if (!active || !authUser) return;
        setUser({
          name: authUser.user_metadata?.full_name,
          email: authUser.email,
          id: authUser.id,
        });
      } catch {
        // Chat personalisation is best-effort; never block the page.
      }
    })();

    return () => {
      active = false;
    };
  }, [hidden]);

  useEffect(() => {
    if (!user) return;

    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_API.visitor = { name: user.name, email: user.email };

    const apply = () =>
      window.Tawk_API?.setAttributes?.(
        { name: user.name, email: user.email, userId: user.id },
        () => {},
      );

    // The widget may already be loaded by the time the user resolves.
    if (window.Tawk_API?.setAttributes) apply();
    else window.Tawk_API.onLoad = apply;
  }, [user]);

  if (hidden) return null;

  return (
    <Script
      id="tawk-to"
      strategy="lazyOnload"
      dangerouslySetInnerHTML={{
        __html: `
          var Tawk_API = Tawk_API || {}, Tawk_LoadStart = new Date();
          (function(){
            var s1 = document.createElement("script"), s0 = document.getElementsByTagName("script")[0];
            s1.async = true;
            s1.src = 'https://embed.tawk.to/6ac11beb02986d34c2b1063e/1k415a4ft';
            s1.charset = 'UTF-8';
            s1.setAttribute('crossorigin', '*');
            s0.parentNode.insertBefore(s1, s0);
          })();
        `,
      }}
    />
  );
}
