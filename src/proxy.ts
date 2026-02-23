import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** Proxy-based route protection (Next.js v16).
 * Authentication is validated via httpOnly cookies.
 * We do NOT use localStorage because the proxy runs on the server
 * and can only access cookies.
 */

export function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;

  const isAuthPage =
    request.nextUrl.pathname.startsWith("/login") ||
    request.nextUrl.pathname.startsWith("/register");

  //Redirect unauthenticated users trying to access protected routes.
  if (!token && request.nextUrl.pathname.startsWith("/painel")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Prevent authenticated users from accessing auth pages
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL("/painel", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/painel/:path*", "/login", "/register"],
};