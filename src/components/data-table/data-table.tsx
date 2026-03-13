"use client"

import * as React from "react"
import type { DataTableProps } from "@/models/dataTableProps"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { ArrowUpDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export function DataTable<TData>({
  columns,
  data,
  search,
  onSearchChange,
  itemsPerPage,
  onPerPageChange,
  emailSort,
  onToggleEmailSort,
  page,
  perPage,
  total,
  onPrevPage,
  onNextPage,
}: DataTableProps<TData>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  const totalPages = Math.max(1, Math.ceil(total / perPage))
  const rows = table.getRowModel().rows

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="flex justify-center">
        <Input
          placeholder="Search by email..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full max-w-sm text-center"
        />
      </div>

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => {
                  // Uses the column ID instead of the header text to detect the email column.
                  const isEmailHeader = header.column.id === "email"
                  return (
                    <TableHead key={header.id}>
                      <div className="flex items-center gap-2">
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                        {isEmailHeader && (
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                            onClick={onToggleEmailSort}
                            title={`Sort email (${emailSort === "asc" ? "A→Z" : "Z→A"})`}
                            aria-label={`Sort email ${emailSort === "asc" ? "descending" : "ascending"}`}
                          >
                            <ArrowUpDown className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {rows.length ? (
              rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">Registered users: {total}</div>
        <div className="flex items-center gap-3">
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

          <Button variant="outline" size="sm" onClick={onPrevPage} disabled={page <= 1}>
            Previous
          </Button>

          <div className="text-sm">
            Page {page} of {totalPages}
          </div>

          <Button variant="outline" size="sm" onClick={onNextPage} disabled={page >= totalPages}>
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}