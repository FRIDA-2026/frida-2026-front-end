"use server";

import { ApiServerError, apiServerFetch } from "@/lib/apiServerFetch";
import type { LoginResponse } from "@/models/LoginResponse";

export async function refreshTokens(refreshToken: string): Promise<LoginResponse | null> {
    try {
        return await apiServerFetch<LoginResponse>("/api/v1/auth/refresh-token", {
            method: "POST",
            body: JSON.stringify({ refresh_token: refreshToken }),
            cache: "no-store",
            skipAuth: true,
            signal: AbortSignal.timeout(8000),
        });
    } catch (error) {
        if (error instanceof ApiServerError && error.kind === "network") {
            throw new Error("Failed to connect to server. Try again later.");
        }
        return null;
    }
}