"use server"

import { getAccessToken } from "@/lib/auth/getToken";

const BACKEND_URL = process.env.BACKEND_URL;

export async function getUserById(id: string) {
  if (!BACKEND_URL) {
    throw new Error("BACKEND_URL environment variable was not set.")
  }
    
  const accessToken = await getAccessToken();
  if (!accessToken) {
    throw new Error("Not logged in")
  }
  
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/users/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`
      },
      signal: AbortSignal.timeout(8000),
    });
    
    if (!res.ok) {
      if (res.status === 404) {
        return null
      }
      throw new Error(res.statusText);
    }
    
    const user = await res.json()
    return user
  } catch (e) {
    const error = e instanceof Error
      ? e.message
      : "Something went wrong."
    throw new Error(error);
  }
}