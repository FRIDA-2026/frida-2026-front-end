import { listUsers, type User } from "@/services/usersService"
import { redirect } from "next/navigation"

type PageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

function asString(v: string | string[] | undefined) {
  if (!v) return ""
  return Array.isArray(v) ? v[0] ?? "" : v
}

function asNumber(v: string | string[] | undefined, fallback: number) {
  const s = asString(v)
  const n = Number(s)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

function looksLikeEmailQuery(q: string) {
// Sends to the backend only when an email address appears (avoids email=admin => zero results)
  return q.includes("@")
}

export default async function TestTablePage({ searchParams }: PageProps) {
  const sp = (await searchParams) ?? {}

  const page = asNumber(sp.page, 1)
  const perPage = asNumber(sp.per_page, 5) // default 5
  const search = asString(sp.search).trim()

  const limit = perPage
  const offset = (page - 1) * limit

  let data: { items: User[]; total: number }

  try {
    const res = await listUsers({
      limit,
      offset,
      email: search && looksLikeEmailQuery(search) ? search : undefined,
    })
    data = { items: res.items, total: res.total }
    // This is if you have the token (normal operation)
 /* } catch (e: any) {
    if (String(e?.message || "").includes("Missing auth_token")) {
     redirect("/login")
    }
    throw e
  }
*/

//to access (tes-table) without a token
  } catch (e: any) {
    if (String(e?.message || "").includes("Missing auth_token")) {
      // Without a token: it doesn't redirect and doesn't break the code, it just shows an empty space.
      data = { items: [], total: 0 }
    } else {
      // Without a token: it doesn't redirect and doesn't break the code, it just shows an empty space.
      throw e
    }
  }

  const TableWrapper = await import("./table-wrapper").then((m) => m.TableWrapper)

  return (
    <div className="container mx-auto py-10 space-y-4">
      <h1 className="text-xl font-semibold text-center">User Management (test-table)</h1>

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