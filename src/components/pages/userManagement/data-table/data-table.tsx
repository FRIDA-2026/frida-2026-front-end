'use client';

import type { DataTableProps } from '@/models/dataTableProps';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import * as React from 'react';
import { Button } from '../../../ui/shadcn/button';
import { Input } from '../../../ui/shadcn/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../ui/shadcn/table';

export function DataTable<TData>({
  columns,
  data,
  search,
  onSearchChange,
  itemsPerPage,
  onPerPageChange,
  sortBy,
  sort, //  direction ("asc"/"desc")
  onToggleSort, //  handler
  page,
  perPage,
  total,
  onPageChange,
  onPrevPage,
  onNextPage,
}: DataTableProps<TData>) {
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const rows = table.getRowModel().rows;

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="flex justify-center">
        <Input
          placeholder="Search by email..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full max-w-sm text-center border-slate-200"
        />
      </div>

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => {
                  const colId = header.column.id;
                  const canSort = header.column.getCanSort?.() ?? false;
                  const isSorted = sortBy === colId;

                  return (
                    <TableHead
                      key={header.id}
                      className="bg-[#005FC9] text-white font-bold"
                    >
                      {canSort ? (
                        <button
                          type="button"
                          className="flex items-center gap-2 w-full text-left bg-transparent border-0 p-0 select-none"
                          style={{
                            color: 'inherit',
                            font: 'inherit',
                            cursor: 'pointer',
                            userSelect: 'none',
                          }}
                          aria-label={`Sort by ${String(colId)}`}
                          title={`Sort by ${colId}`}
                          onClick={() => onToggleSort?.(colId)}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          <span>
                            {isSorted ? (sort === 'asc' ? '⇅' : '⇵') : ' ⇅'}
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
                    <TableCell key={cell.id}>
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

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Items per page:</span>
          <select
            className="h-9 rounded-md border bg-background px-2 text-sm"
            value={itemsPerPage}
            onChange={(e) => onPerPageChange(Number(e.target.value))}
          >
            {[5, 10, 25, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            onClick={onPrevPage}
            disabled={page === 1}
            className="h-9 w-9"
          >
            {'<'}
          </Button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => {
              return p === 1 || p === totalPages || Math.abs(p - page) <= 1;
            })
            .map((p, i, arr) => {
              const prev = arr[i - 1];

              return (
                <React.Fragment key={p}>
                  {prev && p - prev > 1 && (
                    <span className="px-2 text-muted-foreground">...</span>
                  )}

                  <Button
                    variant={p === page ? 'default' : 'outline'}
                    className={`h-9 w-9 rounded-full ${
                      p === page
                        ? 'bg-[#005FC9] text-white hover:bg-[#004EB5]'
                        : ''
                    }`}
                    onClick={() => onPageChange(p)}
                  >
                    {p}
                  </Button>
                </React.Fragment>
              );
            })}

          <Button
            variant="outline"
            size="icon"
            onClick={onNextPage}
            disabled={page === totalPages}
            className="h-9 w-9"
          >
            {'>'}
          </Button>
        </div>
      </div>
    </div>
  );
}
