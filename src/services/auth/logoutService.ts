import { apiServerFetch } from "@/lib/apiServerFetch";
import "server-only";

export async function logoutRequest(refreshToken: string): Promise<void> {
    try {
        await apiServerFetch("/api/v1/auth/logout", {
            method: "POST",
            body: JSON.stringify({ refresh_token: refreshToken }),
        });
    } catch {
        // 
    }
}