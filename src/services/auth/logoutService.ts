"use server";

import { ApiServerError, apiServerFetch } from "@/lib/apiServerFetch";

export async function logoutRequest(refreshToken: string): Promise<void> {
    try {
        await apiServerFetch("/api/v1/auth/logout", {
            method: "POST",
            body: JSON.stringify({ refresh_token: refreshToken }),
            cache: "no-store",
            signal: AbortSignal.timeout(8000),
        });
    } catch (error) {
        if (error instanceof ApiServerError && error.kind === "network") {
            throw new Error("Failed to connect to server. Try again later.");
        }
        throw new Error("Failed to logout. Try again later.");
    }
}