import { listUsers } from "@/services/data-table/usersService"
import type { User } from "@/models/user"
import { TableWrapper } from "@/components/pages/userManagement/data-table/table-wrapper"
import { redirect } from "next/navigation"
import type { UserListPageProps } from "@/models/UserListPageProps"
import { asString, asNumber } from "@/services/data-table/params"
import { ApiServerError } from "@/lib/apiServerFetch";
import { Suspense } from 'react';

export default async function UserListPage({ searchParams }: UserListPageProps) {
  const sp = searchParams instanceof Promise ? await searchParams : searchParams ?? {};

  const page = asNumber(sp.page, 1)
  const perPage = asNumber(sp.per_page, 10)
  const search = asString(sp.search).trim()
  const sort = asString(sp.sort);       
  const sortBy = asString(sp.sort_by);   

  const limit = perPage
  const offset = (page - 1) * limit

  let res: { items: User[]; total: number };

  try {
    res = await listUsers({
        limit,
        offset,
        email__ilike: search || undefined,
      sort_by: sortBy || undefined,   
      order: sort === "asc" || sort === "desc" ? sort : undefined,
    });
  } catch (e) {
    if (e instanceof ApiServerError && e.kind === "auth") {
      redirect("/login");
    }
    throw e;
  }

  const data: { items: User[]; total: number } = { items: res.items, total: res.total };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-center">
        User Management (userlist)
      </h1>

      <Suspense fallback={<div className="h-64 animate-pulse bg-muted rounded-lg" />}>
        <TableWrapper
          data={data.items}
          total={data.total}
          page={page}
          perPage={perPage}
          search={search}
          sort={sort === "asc" || sort === "desc" ? sort : "asc"}
          sortBy={sortBy} 
        />
      </Suspense>
    </div>
  )
}