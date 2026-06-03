import { StoredCookies } from "@/models/auth/StoredCookies";
import { NextRequest, NextResponse } from "next/server";

export function clearSessionAndRedirect(request: NextRequest, path: string) {
    const response = NextResponse.redirect(
        new URL(`/login?redirect=${encodeURIComponent(path)}`, request.url)
    );
    response.cookies.delete(StoredCookies.access_token);
    response.cookies.delete(StoredCookies.refresh_token);
    response.cookies.delete(StoredCookies.role);
    return response;
}