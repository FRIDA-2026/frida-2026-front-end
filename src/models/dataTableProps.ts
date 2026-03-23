import type { ColumnDef } from "@tanstack/react-table"

export type DataTableProps<TData> = {
  columns: ColumnDef<TData, any>[]
  data: TData[]

  search: string
  onSearchChange: (value: string) => void

  itemsPerPage: number
  onPerPageChange: (value: number) => void

  sortBy: string
  sort: "asc" | "desc"
  onToggleSort: (columnId: string, direction: "asc" | "desc") => void

  page: number
  perPage: number
  total: number
  onPageChange: (page: number) => void
  onPrevPage: () => void
  onNextPage: () => void
}