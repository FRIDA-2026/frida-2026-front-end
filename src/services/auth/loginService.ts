"use server"

import { loginSchema } from '@/schemas/auth/loginSchema';
import type { LoginResponse } from '@/models/LoginResponse';
import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";
import type { z } from 'zod';

export async function loginRequest(
  credentials: z.infer<typeof loginSchema>
): Promise<LoginResponse> {
  try {
    return await apiServerFetch<LoginResponse>("/api/v1/auth/login", {
      method: "POST",
      skipAuth: true,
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
    throw new Error("Failed to login. Try again later.");
  }
}