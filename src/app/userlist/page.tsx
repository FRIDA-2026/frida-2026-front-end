import { listUsers } from "@/services/usersService"
import type { User } from "@/models/user"
import { TableWrapper } from "@/components/data-table/table-wrapper"
/*import { redirect } from "next/navigation"*/
import type { TestTablePageProps } from "@/models/TestTablePageProps"
import { getAuthTokenFromCookies } from "@/utils/auth-server"

function asString(v: string | string[] | undefined) {
  if (!v) return ""
  return Array.isArray(v) ? v[0] ?? "" : v
}

function asNumber(v: string | string[] | undefined, fallback: number) {
  const s = asString(v)
  const n = Number(s)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

export default async function TestTablePage({ searchParams }: TestTablePageProps) {
  // unwrap searchParams if it's a Promise
  const sp = searchParams instanceof Promise ? await searchParams : searchParams ?? {}

  const page = asNumber(sp.page, 1)
  const perPage = asNumber(sp.per_page, 5)
  const search = asString(sp.search).trim()

  const limit = perPage
  const offset = (page - 1) * limit

  let data: { items: User[]; total: number }

  const token = (await getAuthTokenFromCookies()) ?? ""

  try {
    const res = await listUsers(
      {
        limit,
        offset,
        email__like: search || undefined,
      },
      token
    )

    data = { items: res.items, total: res.total }
    // This is if you have the token (normal operation)
 /* } catch (e: any) {
    if (String(e?.message || "").includes("Missing auth_token")) {
     redirect("/login")
    }
    throw e
  }
*/

//to access (test-table) without a token
  } catch (e: any) {
    if (String(e?.message || "").includes("Missing auth_token")) {
      data = { items: [], total: 0 } // show empty data if no token
    } else {
      throw e
    }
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
      />
    </div>
  )
}