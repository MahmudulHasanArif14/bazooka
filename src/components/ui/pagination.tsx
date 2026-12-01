import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  currentPage,
  totalPages,
  basePath = "/",
  searchParams = {},
}: {
  currentPage: number;
  totalPages: number;
  basePath?: string;
  searchParams?: Record<string, string>;
}) {
  if (totalPages <= 1) return null;

  const buildHref = (page: number) => {
    const params = new URLSearchParams(searchParams);
    if (page > 1) params.set("page", String(page));
    else params.delete("page");
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  // Build page number list with ellipsis
  const pages: (number | "…")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("…");
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    ) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push("…");
    pages.push(totalPages);
  }

  return (
    <nav className="flex items-center justify-center gap-1.5 mt-12 flex-wrap">
      {/* Prev */}
      {currentPage > 1 ? (
        <Link
          href={buildHref(currentPage - 1)}
          aria-label="Previous page"
          className="w-10 h-10 rounded-lg border border-white/10 bg-white/[0.03] flex items-center justify-center text-gray-300 hover:text-white hover:border-white/25 transition"
        >
          <ChevronLeft className="w-4 h-4" />
        </Link>
      ) : (
        <div className="w-10 h-10 rounded-lg border border-white/5 bg-white/[0.01] flex items-center justify-center text-gray-600 cursor-not-allowed">
          <ChevronLeft className="w-4 h-4" />
        </div>
      )}

      {/* Page numbers */}
      {pages.map((p, i) =>
        p === "…" ? (
          <span
            key={`e-${i}`}
            className="w-10 h-10 flex items-center justify-center text-gray-500 select-none"
          >
            …
          </span>
        ) : p === currentPage ? (
          <span
            key={p}
            aria-current="page"
            className="w-10 h-10 rounded-lg bg-white text-black flex items-center justify-center text-sm font-bold tabular-nums"
          >
            {p}
          </span>
        ) : (
          <Link
            key={p}
            href={buildHref(p)}
            className="w-10 h-10 rounded-lg border border-white/10 bg-white/[0.03] flex items-center justify-center text-sm text-gray-300 hover:text-white hover:border-white/25 transition tabular-nums"
          >
            {p}
          </Link>
        ),
      )}

      {/* Next */}
      {currentPage < totalPages ? (
        <Link
          href={buildHref(currentPage + 1)}
          aria-label="Next page"
          className="w-10 h-10 rounded-lg border border-white/10 bg-white/[0.03] flex items-center justify-center text-gray-300 hover:text-white hover:border-white/25 transition"
        >
          <ChevronRight className="w-4 h-4" />
        </Link>
      ) : (
        <div className="w-10 h-10 rounded-lg border border-white/5 bg-white/[0.01] flex items-center justify-center text-gray-600 cursor-not-allowed">
          <ChevronRight className="w-4 h-4" />
        </div>
      )}
    </nav>
  );
}
