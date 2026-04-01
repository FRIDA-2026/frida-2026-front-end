import { listUsers } from "@/services/data-table/usersService"
import type { User } from "@/models/user"
import { TableWrapper } from "@/components/pages/userManagement/data-table/table-wrapper"
import { redirect } from "next/navigation"
import type { UserListPageProps } from "@/models/UserListPageProps"
import { asString, asNumber } from "@/services/data-table/params"
import { getAccessToken } from "@/lib/auth/getToken"

export default async function UserListPage({ searchParams }: UserListPageProps) {
  // unwrap searchParams if it's a Promise
  const sp = searchParams instanceof Promise ? await searchParams : searchParams ?? {}

  const page = asNumber(sp.page, 1)
  const perPage = asNumber(sp.per_page, 10)
  const search = asString(sp.search).trim()
  const sort = asString(sp.sort);       
  const sortBy = asString(sp.sort_by);   

  const limit = perPage
  const offset = (page - 1) * limit

  let data: { items: User[]; total: number }

  const token = await getAccessToken()

  if (!token) {
    redirect("/login")
  }

  try {
    const res = await listUsers(
      {
        limit,
        offset,
        email__ilike: search || undefined,

         sort_by: sortBy || undefined,   
        order: (sort === "asc" || sort === "desc") ? sort : undefined,  

      },
      token
    )

    data = { items: res.items, total: res.total }
  } catch (e: any) {
    throw e
  }

  return (
    <div className="container mx-auto py-10 space-y-4">
      <h1 className="text-xl font-semibold text-center">User Management (userlist)</h1>

      <TableWrapper
        data={data.items}
        total={data.total}
        page={page}
        perPage={perPage}
        search={search}
        sort={sort === "asc" || sort === "desc" ? sort : "asc"}
        sortBy={sortBy} 
      />
    </div>
  )
}