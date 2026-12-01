/**
 * Shared loading skeletons.
 *
 * These back the `loading.tsx` boundaries on every data-driven route. In the
 * App Router, `<Link>` prefetching of a *dynamic* route can only prefetch the
 * route's loading state — with no loading.tsx, a click blocks on the full
 * server render (cookies + Supabase round trips) and the old page stays frozen
 * on screen. These give navigation an instant paint.
 */

export function Shimmer({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-white/[0.06] ${className}`}
      aria-hidden="true"
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Shimmer className="aspect-[3/4] w-full rounded-2xl" />
      <Shimmer className="h-3 w-3/4" />
      <Shimmer className="h-3 w-1/3" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function PageHeaderSkeleton() {
  return (
    <div className="mb-10 flex flex-col gap-4">
      <Shimmer className="h-3 w-40" />
      <Shimmer className="h-8 w-64" />
      <Shimmer className="h-3 w-80 max-w-full" />
    </div>
  );
}

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3">
      <Shimmer className="h-10 w-full rounded-xl" />
      {Array.from({ length: rows }).map((_, i) => (
        <Shimmer key={i} className="h-14 w-full rounded-xl" />
      ))}
    </div>
  );
}

export function CatalogPageSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div
      className="min-h-screen bg-transparent text-white"
      role="status"
      aria-label="Loading"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <PageHeaderSkeleton />
        <ProductGridSkeleton count={count} />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
