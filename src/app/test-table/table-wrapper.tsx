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

  // input é instantâneo
  const [searchDraft, setSearchDraft] = React.useState(search)

  // mantém draft sincronizado com a URL quando navegar (back/forward)
  React.useEffect(() => {
    setSearchDraft(search)
  }, [search])

  // valor "deferred" para side-effects (URL/fetch), sem travar a UI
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

  // Atualiza a URL com debounce, MAS a UI já mudou porque usa searchDraft
  React.useEffect(() => {
    const t = window.setTimeout(() => {
      // só faz push se realmente mudou (evita loop)
      if (deferredSearch !== search) {
        pushParams({ page: "1", search: deferredSearch })
      }
    }, 250)

    return () => window.clearTimeout(t)
  }, [deferredSearch, pushParams, search])

  const onSearchChange = React.useCallback((value: string) => {
    setSearchDraft(value) // instantâneo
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

  // filtro usa searchDraft (instantâneo, sem delay)
  const filteredData = React.useMemo(() => {
    const q = (searchDraft ?? "").trim().toLowerCase()
    if (!q) return data
    return data.filter((u) => u.email.toLowerCase().includes(q))
  }, [data, searchDraft])

  // sort por email
  const sortedData = React.useMemo(() => {
    const copy = [...filteredData]
    copy.sort((a, b) => a.email.localeCompare(b.email, "pt-BR"))
    if (emailSort === "desc") copy.reverse()
    return copy
  }, [filteredData, emailSort])

  const columns = React.useMemo(
    () =>
      buildUserColumns({
        onEdit: (u) => alert(`Editar (placeholder): ${(u as any).email}`),
        onSoftDeleteNotImplemented: (u) => alert(`Soft delete — não implementado: ${(u as any).email}`),
        onHardDeleteNotImplemented: (u) => alert(`Hard delete — não implementado: ${(u as any).email}`),
      }) as ColumnDef<TData, any>[],
    []
  )

  return (
    <DataTable
      columns={columns}
      data={sortedData}
      total={sortedData.length}
      page={1}
      perPage={Math.max(1, sortedData.length)}
      search={searchDraft}                 // INPUT SEM DELAY
      onSearchChange={onSearchChange}      // INPUT SEM DELAY
      onPrevPage={onPrevPage}
      onNextPage={onNextPage}
      itemsPerPage={perPage}
      onPerPageChange={onPerPageChange}
      emailSort={emailSort}
      onToggleEmailSort={() => setEmailSort((s) => (s === "asc" ? "desc" : "asc"))}
    />
  )
}