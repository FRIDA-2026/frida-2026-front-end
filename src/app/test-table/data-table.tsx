"use client"

import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { ArrowUpDown } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type Props<TData> = {
  columns: ColumnDef<TData, any>[]
  data: TData[]

  search: string
  onSearchChange: (value: string) => void

  // footer controls
  itemsPerPage: number
  onPerPageChange: (value: number) => void

  // email sort ui
  emailSort: "asc" | "desc"
  onToggleEmailSort: () => void

  // pagination buttons (mantive)
  page: number
  perPage: number
  total: number
  onPrevPage: () => void
  onNextPage: () => void
}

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
}: Props<TData>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  const totalPages = Math.max(1, Math.ceil(total / perPage))
  const rows = table.getRowModel().rows

  return (
    <div className="space-y-4">
      {/* Search centered */}
      <div className="flex justify-center">
        <Input
          placeholder="Buscar por email..."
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
                  const isEmailHeader = header.column.columnDef.header === "Email"
                  return (
                    <TableHead key={header.id}>
                      <div className="flex items-center gap-2">
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}

                        {isEmailHeader ? (
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                            onClick={onToggleEmailSort}
                            title={`Ordenar email (${emailSort === "asc" ? "A→Z" : "Z→A"})`}
                          >
                            <ArrowUpDown className="h-4 w-4" />
                          </button>
                        ) : null}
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
                  Nenhum resultado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer like your model */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">Total: {total}</div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Itens por página:</span>
            <select
              className="h-9 rounded-md border bg-background px-2 text-sm"
              value={itemsPerPage}
              onChange={(e) => onPerPageChange(Number(e.target.value))}
            >
              {[1, 10, 25, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <Button variant="outline" size="sm" onClick={onPrevPage} disabled={page <= 1}>
            Anterior
          </Button>

          <div className="text-sm">
            Página {page} de {totalPages}
          </div>

          <Button variant="outline" size="sm" onClick={onNextPage} disabled={page >= totalPages}>
            Próxima
          </Button>
        </div>
      </div>
    </div>
  )
}