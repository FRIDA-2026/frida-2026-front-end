import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Proxy-based route protection (Next.js v16).
 *
 * Authentication is validated via httpOnly cookies.
 * Token storage is not handled via localStorage,
 * since the proxy runs on the server and only has access to cookies.
 */
export function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  const protectedRoutes = ["/painel"]; // Add new private routes here

  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  const isAuthPage =
    pathname.startsWith("/login") ||
    pathname.startsWith("/register");

  // Redirect unauthenticated users
  if (!token && isProtectedRoute) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Prevent authenticated users from accessing auth pages
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL("/painel", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/painel/:path*",
    "/login",
    "/register",
  ],
};