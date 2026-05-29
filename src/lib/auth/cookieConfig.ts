import { StoredCookies } from "@/models/auth/StoredCookies";

export const baseCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
};

export function getAuthCookieConfigs(data: { access_token_expires_in: number; refresh_token_expires_in: number }) {
    return [
        {
            name: StoredCookies.access_token,
            maxAge: data.access_token_expires_in,
        },
        {
            name: StoredCookies.refresh_token,
            maxAge: data.refresh_token_expires_in,
        },
        {
            name: StoredCookies.role,
            maxAge: data.refresh_token_expires_in,
        },
    ];
}