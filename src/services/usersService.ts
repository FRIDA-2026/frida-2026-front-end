"use server"

import type { ListUsersParams, UsersListResponse } from "./users.types"
import type { User } from "@/models/user"
import { getAuthTokenFromCookies } from "@/utils/auth-server"


const authToken = await getAuthTokenFromCookies()
const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL

function requireConfig() {
  if (!BACKEND_URL) {
    throw new Error("API URL not configured")
  }
}

/**
 * List users (server-side usage)
 */
export async function listUsers(
  params: ListUsersParams,
  token: string
): Promise<UsersListResponse> {
  requireConfig()

  const url = new URL(`${BACKEND_URL}/api/v1/users/`)
  url.searchParams.set("limit", String(params.limit))
  url.searchParams.set("offset", String(params.offset))

  if (params.email) {
    url.searchParams.set("email", params.email)
  }

  if (params.email__like) {
    url.searchParams.set("email__like", params.email__like)
  }

  if (params.sort_by) {
    url.searchParams.set("sort_by", params.sort_by)
  }
  if (params.order) {
    url.searchParams.set("order", params.order)
  }

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  })

  const data = await res.json().catch(() => null)

  if (!res.ok) {
    const detail = (data as { detail?: string } | null)?.detail
    throw new Error(
      typeof detail === "string"
        ? detail
        : `Failed to fetch users (${res.status}).`
    )
  }

  if (data == null) {
    throw new Error("Unexpected empty response from server.")
  }

  return data as UsersListResponse
}

/**
 * Update user
 */
export async function updateUser(userId: string, data: Partial<User>) {
  requireConfig()

  const res = await fetch(`${BACKEND_URL}/api/v1/users/${userId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    throw new Error(await res.text())
  }

  return await res.json()
}

/**
 * Soft delete user
 */
export async function softDeleteUser(userId: string) {
  requireConfig()
  const authToken = await getAuthTokenFromCookies()

  const res = await fetch(`${BACKEND_URL}/api/v1/users/${userId}`, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${authToken}`, // <-- ENVIE O TOKEN NO HEADER
    },
    credentials: "include",
  })

  if (!res.ok) {
    throw new Error(await res.text())
  }

  return true
}

/**
 * Hard delete user
 */
export async function hardDeleteUser(userId: string) {
  requireConfig()
  const authToken = await getAuthTokenFromCookies()
  const res = await fetch(`${BACKEND_URL}/api/v1/users/${userId}/permanent`, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${authToken}`, // <-- ENVIE O TOKEN NO HEADER
    },
    credentials: "include",
  })

  if (!res.ok) {
    throw new Error(await res.text())
  }

  return true
}