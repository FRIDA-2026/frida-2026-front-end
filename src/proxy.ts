import { NextRequest, NextResponse } from "next/server";
import { StoredCookies } from "./models/auth/StoredCookies";
import { clearAuthCookies } from "./lib/auth/cookies";

const PROTECTED_ROUTES = {
  "/admin": ["ADMIN"],
  "/account": ["CLIENT", "ADMIN"],
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const accessToken = request.cookies.get(StoredCookies.access_token)?.value;
  const refreshToken = request.cookies.get(StoredCookies.refresh_token)?.value;
  const role = request.cookies.get(StoredCookies.role)?.value;
  
  if (!accessToken) {
    if (refreshToken) {
      // temporary solution. refresh validation needs to be inside API wrapper
      const refreshUrl = new URL("/api/auth/refresh", request.url);
      refreshUrl.searchParams.set("redirect", path);
      return NextResponse.redirect(refreshUrl);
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