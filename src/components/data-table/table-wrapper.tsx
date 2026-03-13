"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import type { ColumnDef } from "@tanstack/react-table"
import type { User } from "@/models/user"

import { DataTable } from "./data-table"
import { buildUserColumns } from "./columns"

type EmailSort = "asc" | "desc"

type Props = {
  data: User[]
  total: number
  page: number
  perPage: number
  search: string
}

export function TableWrapper({ data, total, page, perPage, search }: Props) {
  const router = useRouter()
  const sp = useSearchParams()
  const sortParam = sp?.get("sort")
  const emailSort: EmailSort = sortParam === "desc" ? "desc" : "asc"

  const [searchDraft, setSearchDraft] = React.useState(search)

  React.useEffect(() => {
    setSearchDraft(search)
  }, [search])

  const deferredSearch = React.useDeferredValue(searchDraft)

  const pushParams = React.useCallback(
    (patch: Record<string, string>) => {
      const params = new URLSearchParams(sp?.toString() ?? "")
      for (const [k, v] of Object.entries(patch)) {
        if (!v) params.delete(k)
        else params.set(k, v)
      }
      const qs = params.toString()
      router.replace(qs ? `/test-table?${qs}` : "/test-table", { scroll: false })
    },
    [router, sp]
  )

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      if (deferredSearch !== search) {
        pushParams({ page: "1", search: deferredSearch })
      }
    }, 300)
    return () => window.clearTimeout(t)
  }, [deferredSearch, pushParams, search])

  const onSearchChange = React.useCallback((value: string) => {
    setSearchDraft(value)
  }, [])

  const onPerPageChange = React.useCallback(
    (value: number) => pushParams({ page: "1", per_page: String(value) }),
    [pushParams]
  )

  const totalPages = Math.max(1, Math.ceil(total / perPage))

  const onPrevPage = React.useCallback(() => pushParams({ page: String(Math.max(1, page - 1)) }), [page, pushParams])
  const onNextPage = React.useCallback(() => pushParams({ page: String(Math.min(totalPages, page + 1)) }), [page, pushParams, totalPages])

  const onToggleEmailSort = React.useCallback(() => {
    const next = emailSort === "asc" ? "desc" : "asc"
    pushParams({ sort: next })
  }, [emailSort, pushParams])

  const sortedData = React.useMemo(() => {
    const copy = [...data]
    copy.sort((a, b) => a.email.localeCompare(b.email))
    if (emailSort === "desc") copy.reverse()
    return copy
  }, [data, emailSort])

  const handleEdit = React.useCallback((u: User) => alert(`Edit (placeholder): ${u.email}`), [])
  const handleSoftDeleteNotImplemented = React.useCallback((u: User) => alert(`Soft delete — Not implemented: ${u.email}`), [])
  const handleHardDeleteNotImplemented = React.useCallback((u: User) => alert(`Hard delete — Not implemented: ${u.email}`), [])

  const columns: ColumnDef<User>[] = React.useMemo(
    () =>
      buildUserColumns({
        onEdit: handleEdit,
        onSoftDeleteNotImplemented: handleSoftDeleteNotImplemented,
        onHardDeleteNotImplemented: handleHardDeleteNotImplemented,
      }),
    [handleEdit, handleSoftDeleteNotImplemented, handleHardDeleteNotImplemented]
  )

  return (
    <DataTable<User>
      columns={columns}
      data={sortedData}
      total={total}
      page={page}
      perPage={perPage}
      search={searchDraft}
      onSearchChange={onSearchChange}
      onPrevPage={onPrevPage}
      onNextPage={onNextPage}
      itemsPerPage={perPage}
      onPerPageChange={onPerPageChange}
      emailSort={emailSort}
      onToggleEmailSort={onToggleEmailSort}
    />
  )
}