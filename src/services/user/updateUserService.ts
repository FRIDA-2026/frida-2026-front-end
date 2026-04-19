"use server"

import { updateUserSchema } from "@/schemas/auth/updateUserSchema";
import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";
import type { z } from "zod";

export async function updateUserRequest(
  fields: z.infer<typeof updateUserSchema>,
  id: number
) {
  try {
    return await apiServerFetch(`/api/v1/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(fields),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
  } catch (e) {
    if (e instanceof ApiServerError && e.kind === "auth") {
      throw new Error("Not logged in");
    }
    if (e instanceof ApiServerError && e.kind === "network") {
      throw new Error("Failed to connect to server. Try again later.");
    }
    throw new Error("Failed to update user. Try again later.");
  }
}