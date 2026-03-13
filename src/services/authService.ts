import { loginSchema } from "@/schemas/loginSchema";
import { LoginResponse } from "@/models/LoginResponse";
import { z } from "zod";

const BACKEND_URL = process.env.BACKEND_URL;

export async function loginRequest(credentials: z.infer<typeof loginSchema>): Promise<LoginResponse> {
  
  if (!BACKEND_URL) {
    throw new Error("BACKEND_URL environment variable was not set.")
  }
  
  const response = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  const data: LoginResponse = await response.json();
  if (!response.ok || !data.access_token) {
    throw new Error("Failed to authenticate. Try again.");
  }
  
  return data
}