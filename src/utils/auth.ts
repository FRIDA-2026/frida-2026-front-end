import { cookies } from "next/headers"

export async function getAuthTokenFromCookies(): Promise<string | undefined> {
  const store = await cookies()
  return store.get("auth_token")?.value
}