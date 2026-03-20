import { loginSchema } from "@/schemas/loginSchema";
import { LoginResponse } from "@/models/LoginResponse";
import { z } from "zod";

const BACKEND_URL = process.env.BACKEND_URL;

export async function loginRequest(credentials: z.infer<typeof loginSchema>): Promise<LoginResponse> {

  let response: Response;
  
  try {
      response = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
  } catch {
    throw new Error("Failed to connect to server. Try again later.")
  }

  const data = await response.json();
  console.log(data.error)
  if (!data.ok){
    if (data.error.status === 401) {
      throw new Error("Failed to authenticate. Try again.");
    } else { 
      throw new Error("Failed to connect to server. Try again later.");
    }
  }
  return data
}