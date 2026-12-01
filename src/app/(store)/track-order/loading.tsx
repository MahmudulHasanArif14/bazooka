import { PageHeaderSkeleton, Shimmer } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8" role="status" aria-label="Loading">
      <PageHeaderSkeleton />
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Shimmer key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
        <Shimmer className="h-72 w-full rounded-2xl" />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
