"use server"

import { updateUserSchema } from "@/schemas/updateUserSchema";
import { getAccessToken } from "@/lib/auth/getToken";
import { z } from "zod";


export async function updateUserRequest(fields: z.infer<typeof updateUserSchema>, id: number){
  const BACKEND_URL = process.env.BACKEND_URL;
  if (!BACKEND_URL) {
    throw new Error("BACKEND_URL environment variable was not set.")
  }
  
  const accessToken = await getAccessToken();
  if (!accessToken) {
    throw new Error("Not logged in")
  }
  
  const response = await fetch(`${BACKEND_URL}/api/v1/users/${id}`, {
    method: "PUT",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${accessToken}`
    },
    body: JSON.stringify(fields),
    signal: AbortSignal.timeout(8000),
  })
  
  const data = await response.json();
  if (!response.ok) {
    throw new Error("Failed to update user. Try again later.")
  }
  
  return data;
}