import { NextRequest, NextResponse } from "next/server";
import { StoredCookies } from "./models/auth/StoredCookies";

const PROTECTED_ROUTES = {
  "/admin": ["ADMIN"],
  "/account": ["CLIENT", "ADMIN"],
  "/datasets": ["CLIENT", "ADMIN"],
}

const NON_SESSIONED_ROUTES = [
  "/login",
  "/register",
  "/activate"
]

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const accessToken = request.cookies.get(StoredCookies.access_token)?.value;
  const role = request.cookies.get(StoredCookies.role)?.value;
  
  if (accessToken && NON_SESSIONED_ROUTES.includes(path)){
    return NextResponse.redirect(new URL("/", request.url))
  }
  
  const allowedRoles = Object.entries(PROTECTED_ROUTES).find(([route]) =>
    path.startsWith(route)
  )?.[1];
  
  // user tries to access protected route
   if (allowedRoles) {
    // user is not logged in
    if (!accessToken) {
      return NextResponse.redirect(new URL(`/login?redirect=${encodeURIComponent(path)}`, request.url));
    }
    
    // user is not authorized
    if (!role || !allowedRoles.includes(role)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }
    
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next|favicon.ico).*)'
  ]
}