"use server"

import { ApiServerError, apiServerFetch } from "@/lib/apiServerFetch";
import { changePasswordSchema } from "@/schemas/auth/changePasswordSchema";
import z from "zod";

export async function changePasswordRequest(credentials: z.infer<typeof changePasswordSchema>) {
  try {
    return await apiServerFetch("/api/v1/users/change-password", {
      method: "POST",
      body: JSON.stringify(credentials),
      cache: "no-store",
    });
  } catch (e) {
    if (e instanceof ApiServerError) {
      if (e.kind === "network") {
        throw new Error("Failed to connect to server. Try again later.");
      }
      if (e.kind === "http" && e.status === 401) {
        throw new Error("Failed to authenticate. Try again.");
      }
    }
    throw new Error("Failed to update password. Try again later.");
  }
}