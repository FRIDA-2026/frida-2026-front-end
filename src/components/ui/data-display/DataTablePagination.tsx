'use client';

import { Button } from '@/components/ui/shadcn/button';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DataTablePaginationProps {
  page: number;
  perPage: number;
  total: number;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
  perPageOptions?: number[];
  className?: string;
}

export function DataTablePagination({
  page,
  perPage,
  total,
  onPageChange,
  onPerPageChange,
  onPrevPage,
  onNextPage,
  perPageOptions = [5, 10, 25, 50],
  className,
}: DataTablePaginationProps) {
  const isMobile = useMediaQuery('(max-width: 767px)');

  const safePerPage = Math.max(1, Number(perPage) || 10);
  const safeTotal = Math.max(0, Number(total) || 0);
  const totalPages = Math.max(1, Math.ceil(safeTotal / safePerPage));

  const getPageNumbers = () => {
    const pages: (number | '...')[] = [];
    const maxLoops = Math.min(totalPages, 100);

    for (let i = 1; i <= maxLoops; i++) {
      if (i === 1 || i === maxLoops || Math.abs(i - page) <= 1) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }
    return pages;
  };

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground whitespace-nowrap">
          Items per page:
        </span>
        <select
          className="h-9 rounded-md border border-input bg-background px-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
          value={safePerPage}
          onChange={(e) => onPerPageChange(Number(e.target.value))}
          aria-label="Items per page"
        >
          {perPageOptions.map((n: number) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <span className="text-sm text-muted-foreground ml-2 hidden sm:inline">
          {Math.min((page - 1) * safePerPage + 1, safeTotal)}–
          {Math.min(page * safePerPage, safeTotal)} de {safeTotal}
        </span>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          onClick={onPrevPage}
          disabled={page <= 1}
          className="h-9 w-9 cursor-pointer"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {isMobile ? (
          <span className="text-sm text-muted-foreground px-2 whitespace-nowrap">
            Page {page} of {totalPages}
          </span>
        ) : (
          getPageNumbers().map((p, i) =>
            p === '...' ? (
              <span
                key={`ellipsis-${i}`}
                className="px-1 text-muted-foreground"
              >
                ...
              </span>
            ) : (
              <Button
                key={p}
                variant={p === page ? 'default' : 'outline'}
                size="icon"
                className={cn(
                  'h-9 w-9 cursor-pointer',
                  p === page && 'bg-brand text-white hover:bg-brand-dark',
                )}
                onClick={() => onPageChange(p as number)}
                aria-label={`Go to page ${p}`}
                aria-current={p === page ? 'page' : undefined}
              >
                {p}
              </Button>
            ),
          )
        )}

        <Button
          variant="outline"
          size="icon"
          onClick={onNextPage}
          disabled={page >= totalPages}
          className="h-9 w-9 cursor-pointer"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
}
