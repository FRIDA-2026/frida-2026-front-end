import { NextRequest, NextResponse } from "next/server";
import { getCookie } from "./lib/auth/getCookie";
import { StoredCookies } from "./models/auth/StoredCookies";
import { clearAuthCookies } from "./lib/auth/cookies";

const PROTECTED_ROUTES = {
  "/admin": ["ADMIN"],
  "/account": ["CLIENT", "ADMIN"],
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  const accessToken = await getCookie(StoredCookies.access_token);
  const refreshToken = await getCookie(StoredCookies.refresh_token);
  const role = await getCookie(StoredCookies.role);
  
  if (!accessToken) {
    if (refreshToken) {
      return NextResponse.redirect(new URL("/api/auth/refresh", request.url));
    } else {
      await clearAuthCookies();
    }
  }
  
  const allowedRoles = Object.entries(PROTECTED_ROUTES).find(([route]) =>
    path.startsWith(route)
  )?.[1];
  
  if (allowedRoles) {
    if (role) {
      // user is logged in
      if (!allowedRoles.includes(role)) {
          // unauthorized access
          return NextResponse.redirect(new URL("/", request.url));
      }
    } else {
      // user is trying to access protected route without being logged in
      return NextResponse.redirect(new URL("/login", request.url))
    }
  }
    
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next|favicon.ico).*)'
  ]
}