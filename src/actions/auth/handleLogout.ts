"use server";

import { clearAuthCookies } from "@/lib/auth/clearAuthCookies";
import { getCookie } from "@/lib/auth/getCookie";
import { StoredCookies } from "@/models/auth/StoredCookies";
import { logoutRequest } from "@/services/auth/logoutService";
import { redirect } from "next/navigation";

export async function handleLogout() {
    const refreshToken = await getCookie(StoredCookies.refresh_token);

    if (refreshToken) {
        await logoutRequest(refreshToken);
    }

    await clearAuthCookies();
    redirect("/login");
}