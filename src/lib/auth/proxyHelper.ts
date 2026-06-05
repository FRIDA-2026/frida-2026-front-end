import { StoredCookies } from "@/models/auth/StoredCookies";
import { NextRequest, NextResponse } from "next/server";

export function clearSessionAndRedirect(request: NextRequest, path: string) {
    const loginUrl = new URL("/login", request.url);

    if (path !== "/") {
        loginUrl.searchParams.set("redirect", path);
    }

    const response = NextResponse.redirect(loginUrl);
    const cookieOptions = { path: "/", sameSite: "lax" as const };

    response.cookies.delete({ name: StoredCookies.access_token, ...cookieOptions });
    response.cookies.delete({ name: StoredCookies.refresh_token, ...cookieOptions });
    response.cookies.delete({ name: StoredCookies.role, ...cookieOptions });
    return response;
}