"use server";

import { StoredCookies } from "@/models/auth/StoredCookies";
import { cookies } from "next/headers";

export async function clearAuthCookies() {
    const cookieStore = await cookies();
    cookieStore.delete(StoredCookies.access_token);
    cookieStore.delete(StoredCookies.refresh_token);
    cookieStore.delete(StoredCookies.role);
}
