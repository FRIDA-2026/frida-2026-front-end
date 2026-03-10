import { cookies } from "next/headers"

const BACKEND_URL = process.env.BACKEND_URL

export type UserRole = "ADMIN" | "CLIENT"

export type User = {
  id: number
  first_name: string
  middle_name?: string | null
  last_name: string
  email: string
  role: UserRole
  is_active: boolean
}

export type UsersListResponse = {
  total: number
  limit: number
  offset: number
  items: User[]
}

export type ListUsersParams = {
  limit: number
  offset: number
  email?: string
}

async function getAuthTokenFromCookies() {
  const store = await cookies()
  return store.get("auth_token")?.value
}

export async function listUsers(params: ListUsersParams): Promise<UsersListResponse> {
  if (!BACKEND_URL) throw new Error("BACKEND_URL environment variable was not set.")

  const token = await getAuthTokenFromCookies()
  if (!token) throw new Error("Missing auth_token cookie. Please login again.")

  const url = new URL(`${BACKEND_URL}/api/v1/users/`)
  url.searchParams.set("limit", String(params.limit))
  url.searchParams.set("offset", String(params.offset))
  if (params.email) url.searchParams.set("email", params.email)

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  })

  const data = await res.json().catch(() => null)

  if (!res.ok) {
    throw new Error(
      typeof data?.detail === "string" ? data.detail : `Failed to fetch users (${res.status}).`
    )
  }

  if (data == null) {
    throw new Error("Unexpected empty response from server.")
  }

  return data
}