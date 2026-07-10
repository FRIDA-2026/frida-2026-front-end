"use server";

import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";
import type { GetUserResponse } from "@/models/GetUserResponse";

export async function getMe(): Promise<GetUserResponse> {
  return apiServerFetch<GetUserResponse>("/api/v1/users/me", {
    method: "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
}
