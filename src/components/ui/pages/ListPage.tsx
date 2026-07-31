'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import type { LucideIcon } from 'lucide-react';
import { Plus } from 'lucide-react';
import Link from 'next/link';

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> {
    className?: string;
  }
}

import { DataTableFilters } from '@/components/ui/data-display/DataTableFilters';
import { DataTablePagination } from '@/components/ui/data-display/DataTablePagination';
import { DataTableSearchBar } from '@/components/ui/data-display/DataTableSearchBar';
import { EmptyState } from '@/components/ui/layout/EmptyState';
import { PageHeader } from '@/components/ui/layout/PageHeader';
import { Button } from '@/components/ui/shadcn/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/shadcn/table';
import { useCallback, useState } from 'react';
import { useListPageParams } from '@/hooks/useListPageParams';

interface FilterDef {
  id: string;
  label: string;
  options: { label: string; value: string }[];
  type: 'select' | 'checkbox';
}

interface ListPageProps<TData> {
  title: string;
  subtitle?: string;
  backHref?: string;
  columns: ColumnDef<TData>[];
  data: TData[];
  total: number;

  filters?: FilterDef[];
  activeFilters?: Record<string, string | string[]>;
  onFilterChange?: (id: string, value: string | string[]) => void;
  onClearFilters?: () => void;

  searchable?: boolean;
  searchPlaceholder?: string;

  newItemHref?: string;
  newItemLabel?: string;
  emptyState?: {
    icon?: LucideIcon;
    title: string;
    description: string;
  };
  isLoading?: boolean;
}

export function ListPage<TData>({
  title,
  subtitle,
  backHref,
  columns,
  data,
  total,

  filters,
  activeFilters,
  onFilterChange,
  onClearFilters,

  searchable = true,
  searchPlaceholder,
  newItemHref,
  newItemLabel,
  emptyState,
  isLoading,
}: ListPageProps<TData>) {
  const {
    page,
    perPage,
    search,
    sort,
    sortBy,
    onSearchChange,
    onPageChange,
    onPerPageChange,
    onToggleSort,
  } = useListPageParams();

  const [filtersOpen, setFiltersOpen] = useState(false);

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  const onPrevPage = useCallback(
    () => onPageChange(Math.max(1, page - 1)),
    [onPageChange, page],
  );
  const onNextPage = useCallback(
    () => onPageChange(Math.min(totalPages, page + 1)),
    [onPageChange, page, totalPages],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const rows = table.getRowModel().rows;

  const hasData = rows.length > 0;
  const isSearching = search !== '';
  const showEmptyState = !hasData && !isLoading;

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
            value={search}
            onChange={onSearchChange}
            placeholder={searchPlaceholder ?? 'Search...'}
            className="flex-1 min-w-50"
          />
        )}

        {filters && activeFilters && onFilterChange && onClearFilters && (
          <DataTableFilters
            filters={filters}
            activeFilters={activeFilters}
            onFilterChange={onFilterChange}
            onClearFilters={onClearFilters}
            open={filtersOpen}
            onOpenChange={setFiltersOpen}
            variant="button-only"
          />
        )}
      </div>

      {filtersOpen &&
        filters &&
        activeFilters &&
        onFilterChange &&
        onClearFilters && (
          <DataTableFilters
            filters={filters}
            activeFilters={activeFilters}
            onFilterChange={onFilterChange}
            onClearFilters={onClearFilters}
            open={filtersOpen}
            variant="panel-only"
          />
        )}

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
              <Button variant="outline" onClick={() => onSearchChange('')}>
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
        <div className="bg-card rounded-lg border p-6 space-y-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((hg) => (
                  <TableRow key={hg.id}>
                    {hg.headers.map((header) => {
                      const colId = header.column.id;
                      const isSorted = sortBy === colId;

                      return (
                        <TableHead
                          key={header.id}
                          className={header.column.columnDef.meta?.className}
                        >
                          {header.column.getCanSort?.() ? (
                            <button
                              type="button"
                              className="flex items-center gap-2 w-full text-left bg-transparent border-0 p-0 select-none font-medium cursor-pointer group"
                              aria-label={`Sort by ${String(colId)}`}
                              onClick={() => onToggleSort(colId)}
                            >
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                              <span
                                className={`inline-block w-4 text-center text-muted-foreground ${!isSorted ? 'opacity-0 group-hover:opacity-100' : ''}`}
                              >
                                {isSorted ? (sort === 'asc' ? '↑' : '↓') : '⇅'}
                              </span>
                            </button>
                          ) : (
                            flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )
                          )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>

              <TableBody>
                {rows.length ? (
                  rows.map((row) => (
                    <TableRow key={row.id} className="hover:bg-muted/50">
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cell.column.columnDef.meta?.className}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      No results.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <DataTablePagination
            page={page}
            perPage={perPage}
            total={total}
            onPageChange={onPageChange}
            onPerPageChange={onPerPageChange}
            onPrevPage={onPrevPage}
            onNextPage={onNextPage}
          />
        </div>
      )}
    </div>
  );
}
