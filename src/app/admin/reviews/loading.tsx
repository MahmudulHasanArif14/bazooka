import { PageHeaderSkeleton, TableSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8" role="status" aria-label="Loading">
      <PageHeaderSkeleton />
      <TableSkeleton />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
