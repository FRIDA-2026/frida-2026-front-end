import "server-only"

import { cookies } from "next/headers"

export async function getAuthTokenFromCookies(): Promise<string | undefined> {
  const store = await cookies()
  return store.get("access_token")?.value
}