"use server"

import { getCookie } from "@/lib/auth/getCookie"
import { StoredCookies } from "@/models/auth/StoredCookies";

const BACKEND_URL = process.env.BACKEND_URL

export async function getMe() {
  if (!BACKEND_URL) {
    throw new Error("BACKEND_URL environment variable was not set");
  }
  
  const accessToken = await getCookie(StoredCookies.access_token);
  if (!accessToken) {
    throw new Error("Not logged in");
  }
  
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/users/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`
      },
      signal: AbortSignal.timeout(8000),
    });
    
    if (!res.ok) {
      throw new Error(res.statusText);
    }
    
    const me = await res.json();
    return me
  } catch (e) {
    const error = e instanceof Error
      ? e.message
      : "Something went wrong."
    throw new Error(error);
  }
}