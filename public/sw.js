/*
 * Service worker.
 *
 * THE CACHE IS NEVER AUTHORITATIVE FOR MONEY OR STOCK (ADR-033).
 *
 * What is cached:
 *   - the offline page and static build assets, cache-first;
 *   - previously visited catalogue pages, network-first, so a repeat visit is
 *     fast but a fresh page always wins when the network answers.
 *
 * What is never cached, under any strategy:
 *   - anything under /api, /cart, /checkout, /account, /admin;
 *   - any non-GET request;
 *   - any response carrying a Set-Cookie header or personal data.
 *
 * A shopper must never be shown a cached price, a cached stock level or a
 * cached order status. If the network is unavailable on one of those paths,
 * the offline page is the correct answer.
 */

/*
 * Bumped from v1: the never-cache list did not account for the locale prefix,
 * so a Bangla visitor's /bn/account and /bn/admin pages could be stored. The
 * new version name discards every cache written by the old worker.
 */
const VERSION = 'v2';
const STATIC_CACHE = `bz-static-${VERSION}`;
const PAGE_CACHE = `bz-pages-${VERSION}`;
const OFFLINE_URL = '/offline';

/**
 * Locale prefixes that may sit in front of any path.
 *
 * Must match `LOCALES` in `lib/i18n/config.ts`. English is unprefixed, but it
 * is listed anyway so an `/en/...` link cannot slip past the check.
 */
const LOCALE_PREFIXES = ['en', 'bn'];

/**
 * Paths whose responses must always come from the network.
 *
 * Route names must match `app/`. A stale name here silently starts caching a
 * private page, which is why `/login` and `/register` are spelled out rather
 * than covered by a loose prefix.
 */
const NEVER_CACHE = [
  '/api/',
  '/auth/',
  '/cart',
  '/checkout',
  '/account',
  '/admin',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/track',
  '/wishlist',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      await cache.addAll([OFFLINE_URL]);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => !key.endsWith(VERSION)).map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

/**
 * Remove a leading locale segment.
 *
 * `/bn/account` is the same route as `/account`, so the never-cache list has
 * to be tested against the unprefixed path or every Bangla page walks past it.
 */
function withoutLocale(pathname) {
  for (const locale of LOCALE_PREFIXES) {
    if (pathname === `/${locale}`) return '/';
    if (pathname.startsWith(`/${locale}/`)) return pathname.slice(locale.length + 1);
  }
  return pathname;
}

function mustBypass(url) {
  const pathname = withoutLocale(url.pathname);
  return NEVER_CACHE.some((path) => pathname === path || pathname.startsWith(path));
}

/**
 * Keep the page cache bounded.
 *
 * Without this every page a shopper ever opens stays in browser storage, and
 * the browser eventually evicts the whole origin — including the offline page.
 */
const MAX_CACHED_PAGES = 50;

async function trimPageCache(cache) {
  const keys = await cache.keys();
  const excess = keys.length - MAX_CACHED_PAGES;
  for (let index = 0; index < excess; index += 1) {
    await cache.delete(keys[index]);
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only GET is ever cacheable. A mutation must reach the server.
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Same-origin only. A third-party response is not ours to cache.
  if (url.origin !== self.location.origin) return;

  if (mustBypass(url)) {
    // Fall through to the network, and show the offline page if it fails,
    // rather than serving a stale cart or order.
    if (request.mode === 'navigate') {
      event.respondWith(
        fetch(request).catch(() => caches.match(OFFLINE_URL).then((r) => r ?? Response.error())),
      );
    }
    return;
  }

  // Build output is content-hashed, so cache-first is safe and fast.
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ??
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
    return;
  }

  // Pages: network first, cache as a fallback for a repeat visit offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok && !response.headers.has('Set-Cookie')) {
            const copy = response.clone();
            const cache = await caches.open(PAGE_CACHE);
            await cache.put(request, copy);
            await trimPageCache(cache);
          }
          return response;
        } catch {
          const cached = await caches.match(request);
          if (cached) return cached;
          const offline = await caches.match(OFFLINE_URL);
          return offline ?? Response.error();
        }
      })(),
    );
  }
});
