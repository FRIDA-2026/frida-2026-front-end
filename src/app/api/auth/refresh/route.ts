import { clearAuthCookies } from "@/lib/auth/clearAuthCookies";
import { setAuthCookies } from "@/lib/auth/cookies";
import { getCookie } from "@/lib/auth/getCookie";
import { StoredCookies } from "@/models/auth/StoredCookies";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const redirectTo = request.nextUrl.searchParams.get("redirect") || "/"
  
  if (!process.env.BACKEND_URL){
    throw new Error("BACKEND_URL environment variable was not set");
  }
  
  const refreshToken = await getCookie(StoredCookies.refresh_token);
  try {
    const response = await fetch(`${process.env.BACKEND_URL}/api/v1/auth/refresh-token`, {
      method: "POST",
      headers: {
        "accept": "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({"refresh_token": refreshToken})
    });
    
    if (response.ok) {
      const newTokens = await response.json();
      await clearAuthCookies();
      await setAuthCookies(newTokens);
    } else {
      await clearAuthCookies()
    }
  } catch {
    await clearAuthCookies()
  }
  
  return NextResponse.redirect(new URL(redirectTo, request.url))
}