import { StoredCookies } from "@/models/auth/StoredCookies"
import { cookies } from "next/headers"
import "server-only"

export async function getAccessToken(): Promise<string | undefined> {
  const store = await cookies()
  return store.get(StoredCookies.access_token)?.value
}