import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  perPage: number;
  baseUrl: string;
}

export function Pagination({ currentPage, totalPages, totalCount, perPage, baseUrl }: PaginationProps) {
  const start = (currentPage - 1) * perPage + 1;
  const end = Math.min(currentPage * perPage, totalCount);

  const pageUrl = (p: number) => `${baseUrl}page=${p}`;

  const pages: (number | "...")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("...");
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    ) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
  }

  const btnBase =
    "inline-flex h-8 w-8 items-center justify-center rounded-md text-sm transition-colors";
  const btnGhost = `${btnBase} hover:bg-accent hover:text-accent-foreground`;
  const btnActive = `${btnBase} bg-[#FF394A] text-white hover:bg-[#e02d3d]`;
  const btnDisabled = `${btnBase} opacity-50 pointer-events-none`;

  return (
    <div className="flex items-center justify-between pt-4">
      <p className="text-sm text-muted-foreground">
        {start}–{end} of {totalCount}
      </p>

      <div className="flex items-center gap-1">
        {currentPage > 1 ? (
          <Link href={pageUrl(currentPage - 1)} className={btnGhost}>
            <ChevronLeft className="h-4 w-4" />
          </Link>
        ) : (
          <span className={btnDisabled}>
            <ChevronLeft className="h-4 w-4" />
          </span>
        )}

        {pages.map((p, i) =>
          p === "..." ? (
            <span key={`dots-${i}`} className="px-1 text-sm text-muted-foreground">
              ...
            </span>
          ) : p === currentPage ? (
            <span key={p} className={btnActive}>
              {p}
            </span>
          ) : (
            <Link key={p} href={pageUrl(p)} className={btnGhost}>
              {p}
            </Link>
          )
        )}

        {currentPage < totalPages ? (
          <Link href={pageUrl(currentPage + 1)} className={btnGhost}>
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span className={btnDisabled}>
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </div>
  );
}
