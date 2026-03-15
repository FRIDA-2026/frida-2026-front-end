import type { ListUsersParams, UsersListResponse } from "./users.types"
import type { User } from "@/models/user"

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL

function requireConfig(token?: string) {
  if (!BACKEND_URL) throw new Error("API URL not configured")
  if (!token) throw new Error("Missing auth_token")
}

export async function listUsers(params: ListUsersParams, token: string): Promise<UsersListResponse> {
  requireConfig(token)

    const API = BACKEND_URL!

  const url = new URL(`${BACKEND_URL}/api/v1/users/`)
  url.searchParams.set("limit", String(params.limit))
  url.searchParams.set("offset", String(params.offset))
  if (params.email) url.searchParams.set("email", params.email)
  if (params.email__like) url.searchParams.set("email__like", params.email__like)

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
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

export async function updateUser(userId: string, data: Partial<User>, token: string) {
  requireConfig(token)

  const res = await fetch(`${BACKEND_URL}/api/v1/users/${userId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  })

  if (!res.ok) throw new Error(await res.text())
  return await res.json()
}

export async function softDeleteUser(userId: string, token: string) {
  requireConfig(token)

  const res = await fetch(`${BACKEND_URL}/api/v1/users/${userId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) throw new Error(await res.text())
  return true
}

export async function hardDeleteUser(userId: string, token: string) {
  requireConfig(token)

  const res = await fetch(`${BACKEND_URL}/api/v1/users/${userId}/permanent`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) throw new Error(await res.text())
  return true
}