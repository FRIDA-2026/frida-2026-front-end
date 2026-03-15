"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import type { ColumnDef } from "@tanstack/react-table"
import type { User } from "@/models/user"

import { DataTable } from "./data-table"
import { buildUserColumns } from "./columns"
import { softDeleteUser, hardDeleteUser } from "@/services/usersService"
import { getTokenFromCookie } from "@/utils/auth-client"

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

      router.replace(qs ? `/userlist?${qs}` : "/userlist", { scroll: false })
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

  const onPrevPage = React.useCallback(
    () => pushParams({ page: String(Math.max(1, page - 1)) }),
    [page, pushParams]
  )

  const onNextPage = React.useCallback(
    () => pushParams({ page: String(Math.min(totalPages, page + 1)) }),
    [page, pushParams, totalPages]
  )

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

  function requireToken(): string | null {
    const token = getTokenFromCookie()

    if (!token) {
      alert("Token not found. Please log in again.")
      return null
    }

    return token
  }

  const handleSoftDelete = React.useCallback(
    async (u: User) => {
      const token = requireToken()
      if (!token) return

      if (
        !window.confirm(
          `Are you sure you want to disable (soft delete) the user ${u.email}?`
        )
      )
        return

      try {
        await softDeleteUser(String(u.id), token)
        router.refresh()
      } catch (err: any) {
        alert("Error disabling user: " + (err?.message ?? "Unknown error"))
      }
    },
    [router]
  )

  const handleHardDelete = React.useCallback(
  async (u: User) => {
    const token = requireToken()
    if (!token) return

    // You can only hard delete if it has already been soft deleted.
    if (u.status !== "DELETED") {
      alert("You can only permanently delete users who have already been soft deleted.")
      return
    }

    if (
      !window.confirm(
        `Are you sure you want to permanently delete the user ${u.email}? This action is irreversible!`
      )
    )
      return

    try {
      await hardDeleteUser(String(u.id), token)
      router.refresh()
    } catch (err: any) {
      alert(
        "Error permanently deleting user: " +
          (err?.message ?? "Unknown error")
      )
    }
  },
  [router]
)

  const handleEdit = React.useCallback((u: User) => {}, [])

  const columns: ColumnDef<User>[] = React.useMemo(
    () =>
      buildUserColumns({
        onEdit: handleEdit,
        onSoftDelete: handleSoftDelete,
        onHardDelete: handleHardDelete,
      }),
    [handleEdit, handleSoftDelete, handleHardDelete]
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
      onPageChange={(p) => pushParams({ page: String(p) })}
    />
  )
}