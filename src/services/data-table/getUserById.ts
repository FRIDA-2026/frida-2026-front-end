"use server";

import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";
import type { getUserResponse } from "@/models/getUserResponse";

export async function getUserById(id: string): Promise<getUserResponse | null> {
  try {
    return await apiServerFetch<getUserResponse>(`/api/v1/users/${id}`, {
      method: "GET",
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
  } catch (e) {
    if (e instanceof ApiServerError && e.kind === "http" && e.status === 404) {
      return null;
    }
    throw e instanceof Error ? e : new Error("Something went wrong.");
  }
}