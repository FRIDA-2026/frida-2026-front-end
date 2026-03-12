import "server-only"
import { getAuthTokenFromCookies } from "@/utils/auth"
import type { ListUsersParams, UsersListResponse } from "./users.types"

const BACKEND_URL = process.env.BACKEND_URL

export async function listUsers(params: ListUsersParams): Promise<UsersListResponse> {
  if (!BACKEND_URL) throw new Error("BACKEND_URL environment variable was not set.")

  const token = await getAuthTokenFromCookies()
  if (!token) throw new Error("Missing auth_token")

  const url = new URL(`${BACKEND_URL}/api/v1/users/`)
  url.searchParams.set("limit", String(params.limit))
  url.searchParams.set("offset", String(params.offset))
  if (params.email) url.searchParams.set("email", params.email)
  if (params.email__like) url.searchParams.set("email__like", params.email__like)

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
    const detail = (data as { detail?: string } | null)?.detail
    throw new Error(typeof detail === "string" ? detail : `Failed to fetch users (${res.status}).`)
  }

  if (data == null) {
    throw new Error("Unexpected empty response from server.")
  }

  return data as UsersListResponse
}