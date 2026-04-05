import { NextRequest, NextResponse } from "next/server";
import { getCookie } from "./lib/auth/getCookie";
import { StoredCookies } from "./models/auth/StoredCookies";

const PROTECTED_ROUTES = {
  "/admin": ["ADMIN"],
  "/account": ["CLIENT", "ADMIN"],
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  const accessToken = await getCookie(StoredCookies.access_token);
  const refreshToken = await getCookie(StoredCookies.refresh_token);
  const role = await getCookie(StoredCookies.role);
  
  const allowedRoles = Object.entries(PROTECTED_ROUTES).find(([route]) =>
    path.startsWith(route)
  )?.[1];
  
  // to get to this point, when automatic logout flux is implemented
  // role will not be able to me undefined. this block is temporary
  if (allowedRoles && role) {
    if (!allowedRoles.includes(role)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }
  return NextResponse.next();
}