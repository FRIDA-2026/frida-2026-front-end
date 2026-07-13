'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { DataTablePagination } from '@/components/ui/data-display/DataTablePagination';
import { DataTableSearchBar } from '@/components/ui/data-display/DataTableSearchBar';
import { usePaginatedState } from '@/components/ui/data-display/usePaginatedState';
import { EmptyState } from '@/components/ui/layout/EmptyState';
import { PageHeader } from '@/components/ui/layout/PageHeader';
import { Button } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface ViewToggleOption {
  label: string;
  value: string;
}

interface CardListPageProps<TItem> {
  title: string;
  subtitle?: string;
  backHref?: string;
  items: TItem[];
  renderCard: (item: TItem) => React.ReactNode;
  total: number;
  searchable?: boolean;
  searchPlaceholder?: string;
  viewToggle?: {
    active: string;
    options: ViewToggleOption[];
    onChange: (value: string) => void;
  };
  newItemHref?: string;
  newItemLabel?: string;
  columns?: {
    mobile: number;
    lg: number;
    xl: number;
  };
  emptyState?: {
    icon?: LucideIcon;
    title: string;
    description: string;
  };
  isLoading?: boolean;
}

export function CardListPage<TItem>({
  title,
  subtitle,
  backHref,
  items,
  renderCard,
  total,
  searchable = true,
  searchPlaceholder,
  viewToggle,
  newItemHref,
  newItemLabel,
  columns: _columns = { mobile: 1, lg: 2, xl: 3 },
  emptyState,
  isLoading,
}: CardListPageProps<TItem>) {
  const paginated = usePaginatedState({ defaultPerPage: 12 });

  const start = (paginated.page - 1) * paginated.perPage;
  const end = start + paginated.perPage;
  const paginatedItems = items.slice(start, end);

  const totalPages = Math.max(1, Math.ceil(total / paginated.perPage));

  const hasItems = paginatedItems.length > 0;
  const isSearching = paginated.search !== '';
  const showEmptyState = !hasItems && !isLoading;

  const safeGrid = `grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8`;

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        subtitle={subtitle}
        backHref={backHref}
        actions={
          newItemHref ? (
            <Button asChild>
              <Link href={newItemHref}>
                <Plus className="h-4 w-4 mr-2" />
                {newItemLabel ?? 'New'}
              </Link>
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        {searchable && (
          <DataTableSearchBar
            value={paginated.search}
            onChange={paginated.setSearch}
            placeholder={searchPlaceholder ?? 'Search...'}
            className="flex-1 min-w-[200px]"
          />
        )}

        {viewToggle && (
          <div
            className="flex bg-muted p-1 rounded-lg"
            role="tablist"
            aria-label="View"
          >
            {viewToggle.options.map((opt) => {
              const isActive = viewToggle.active === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={cn(
                    'px-4 py-1.5 text-sm rounded-md transition-all',
                    isActive
                      ? 'bg-brand text-white shadow-sm font-semibold'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                  onClick={() => {
                    if (!isActive) viewToggle.onChange(opt.value);
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {showEmptyState && emptyState ? (
        <EmptyState
          icon={emptyState.icon}
          title={emptyState.title}
          description={
            isSearching
              ? 'Try a different search term.'
              : emptyState.description
          }
          action={
            isSearching ? (
              <Button variant="outline" onClick={() => paginated.setSearch('')}>
                Clear search
              </Button>
            ) : newItemHref ? (
              <Button asChild>
                <Link href={newItemHref}>
                  <Plus className="h-4 w-4 mr-2" />
                  {newItemLabel ?? 'New'}
                </Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className={safeGrid}>
            {paginatedItems.map((item, index) => (
              <div key={index} className="h-full">
                {renderCard(item)}
              </div>
            ))}
          </div>

          <DataTablePagination
            page={paginated.page}
            perPage={paginated.perPage}
            total={total}
            onPageChange={paginated.setPage}
            onPerPageChange={paginated.setPerPage}
            onPrevPage={() =>
              paginated.setPage(Math.max(1, paginated.page - 1))
            }
            onNextPage={() =>
              paginated.setPage(Math.min(totalPages, paginated.page + 1))
            }
            perPageOptions={[6, 12, 18, 24, 30]}
          />
        </>
      )}
    </div>
  );
}
