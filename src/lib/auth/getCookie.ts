"use server"
import { StoredCookies } from "@/models/auth/StoredCookies";
import { cookies } from "next/headers"

export async function getCookie(cookie: StoredCookies): Promise<string | undefined>{
  const store = await cookies();
  return store.get(cookie)?.value;
}