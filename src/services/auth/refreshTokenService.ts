export async function refreshTokens(refreshToken: string) {
    try {
        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/auth/refresh-token`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refresh_token: refreshToken }),
        });
        if (response.ok) return await response.json();
    } catch {
        // Network failures return null silently
    }
    return null;
}