import { apiServerFetch } from "@/lib/apiServerFetch";
import { LoginResponse } from "@/models/LoginResponse";

export async function refreshTokens(refreshToken: string) {
    try {
        const response = await apiServerFetch<LoginResponse>("/api/v1/auth/refresh-token", {
            method: "POST",
            body: JSON.stringify({ refresh_token: refreshToken }),
        });
        return response;
    } catch {
        return null;
    }
}