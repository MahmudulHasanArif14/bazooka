import { Shimmer, ProductGridSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div className="min-h-screen bg-transparent text-white" role="status" aria-label="Loading">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Shimmer className="mb-8 h-3 w-56" />
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <Shimmer className="aspect-square w-full rounded-3xl" />
            <div className="flex gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Shimmer key={i} className="size-20 rounded-xl" />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <Shimmer className="h-8 w-3/4" />
            <Shimmer className="h-6 w-32" />
            <Shimmer className="h-3 w-full" />
            <Shimmer className="h-3 w-5/6" />
            <Shimmer className="h-3 w-2/3" />
            <div className="mt-2 flex gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Shimmer key={i} className="size-10 rounded-full" />
              ))}
            </div>
            <Shimmer className="mt-4 h-14 w-full rounded-full" />
          </div>
        </div>
        <div className="mt-20">
          <Shimmer className="mb-6 h-6 w-48" />
          <ProductGridSkeleton count={4} />
        </div>
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
