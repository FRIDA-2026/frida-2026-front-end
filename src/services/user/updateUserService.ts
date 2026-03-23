"use server"

import { updateUserSchema } from "@/schemas/updateUserSchema";
import { getAuthTokenFromCookies } from "@/utils/auth";
import { z } from "zod";


export async function updateUserRequest(fields: z.infer<typeof updateUserSchema>, id: number){
  const BACKEND_URL = process.env.BACKEND_URL;
  if (!BACKEND_URL) {
    throw new Error("BACKEND_URL environment variable was not set.")
  }
  
  const accessToken = await getAuthTokenFromCookies();
  if (!accessToken) {
    throw new Error("Not logged in")
  }
  
  console.log(fields)
  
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
  console.log(data)
  if (data.error) {
    throw new Error("Failed to update user. Try again later.")
  }
  
  return data;
}