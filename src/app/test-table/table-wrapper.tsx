"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import type { ColumnDef } from "@tanstack/react-table"
import { DataTable } from "./data-table"
import { buildUserColumns } from "./columns"

type UserLike = {
  id: number
  first_name: string
  middle_name?: string | null
  last_name: string
  email: string
}

type EmailSort = "asc" | "desc"

export function TableWrapper<TData extends UserLike>({
  data,
  total: _totalFromServer,
  page,
  perPage,
  search,
}: {
  data: TData[]
  total: number
  page: number
  perPage: number
  search: string
}) {
  const router = useRouter()
  const sp = useSearchParams()

  const [emailSort, setEmailSort] = React.useState<EmailSort>("asc")

  // instant input
  const [searchDraft, setSearchDraft] = React.useState(search)

  //  keeps (draft) synchronized with the (URL) when navigating (back/forward)
  React.useEffect(() => {
    setSearchDraft(search)
  }, [search])

  // value "deferred" for side-effects (URL/fetch), 
  const deferredSearch = React.useDeferredValue(searchDraft)

  const pushParams = React.useCallback(
    (patch: Record<string, string>) => {
      const params = new URLSearchParams(sp?.toString() ?? "")
      for (const [k, v] of Object.entries(patch)) {
        if (!v) params.delete(k)
        else params.set(k, v)
      }
      const qs = params.toString()
      router.push(qs ? `/test-table?${qs}` : "/test-table")
    },
    [router, sp]
  )

  // Update the URL with debounce
  React.useEffect(() => {
    const t = window.setTimeout(() => {
      // Only push if a change has actually been made (avoids loops).
      if (deferredSearch !== search) {
        pushParams({ page: "1", search: deferredSearch })
      }
    }, 250)

    return () => window.clearTimeout(t)
  }, [deferredSearch, pushParams, search])

  const onSearchChange = React.useCallback((value: string) => {
    setSearchDraft(value) // instant
  }, [])

  const onPerPageChange = React.useCallback(
    (value: number) => {
      pushParams({ page: "1", per_page: String(value) })
    },
    [pushParams]
  )

  const totalPages = Math.max(1, Math.ceil(_totalFromServer / perPage))

  const onPrevPage = React.useCallback(() => {
    pushParams({ page: String(Math.max(1, page - 1)) })
  }, [page, pushParams])

  const onNextPage = React.useCallback(() => {
    pushParams({ page: String(Math.min(totalPages, page + 1)) })
  }, [page, pushParams, totalPages])

  // filter uses searchDraft 
  const filteredData = React.useMemo(() => {
    const q = (searchDraft ?? "").trim().toLowerCase()
    if (!q) return data
    return data.filter((u) => u.email.toLowerCase().includes(q))
  }, [data, searchDraft])

  // sort by email
  const sortedData = React.useMemo(() => {
    const copy = [...filteredData]
    copy.sort((a, b) => a.email.localeCompare(b.email, "pt-BR"))
    if (emailSort === "desc") copy.reverse()
    return copy
  }, [filteredData, emailSort])

  const handleEdit = React.useCallback((u: UserLike) => {
    alert(`Edit (placeholder): ${u.email}`)
  }, [])
  const handleSoftDeleteNotImplemented = React.useCallback((u: UserLike) => {
    alert(`Soft delete — Not implemented: ${u.email}`)
  }, [])
  const handleHardDeleteNotImplemented = React.useCallback((u: UserLike) => {
    alert(`Hard delete — Not implemented: ${u.email}`)
  }, [])
  const columns = React.useMemo(
    () =>
      buildUserColumns({
        onEdit: handleEdit,
        onSoftDeleteNotImplemented: handleSoftDeleteNotImplemented,
        onHardDeleteNotImplemented: handleHardDeleteNotImplemented,
      }) as ColumnDef<TData, any>[],
    [handleEdit, handleSoftDeleteNotImplemented, handleHardDeleteNotImplemented]
  )

  return (
    <DataTable
      columns={columns}
      data={sortedData}
      total={_totalFromServer}
      page={page}
      perPage={perPage}
      search={searchDraft}                 // INPUT WITHOUT DELAY
      onSearchChange={onSearchChange}      // INPUT WITHOUT DELAY
      onPrevPage={onPrevPage}
      onNextPage={onNextPage}
      itemsPerPage={perPage}
      onPerPageChange={onPerPageChange}
      emailSort={emailSort}
      onToggleEmailSort={() => setEmailSort((s) => (s === "asc" ? "desc" : "asc"))}
    />
  )
}