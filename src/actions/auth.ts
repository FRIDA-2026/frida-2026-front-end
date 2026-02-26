"use server"

import { loginSchema } from "@/schemas/loginSchema";
import { redirect } from "next/navigation"
import { z } from "zod";

export default async function handleLogin(prevState: any, formData: FormData) {
  const backend_url = process.env.BACKEND_URL;
  
  const rawData = Object.fromEntries(formData.entries());
  const validatedLoginFields = loginSchema.safeParse(rawData);
  
  let successfullLogin = false;
  
  if (!validatedLoginFields.success) {
    return {
      errors: z.treeifyError(validatedLoginFields.error).properties,
      message: "Invalid data. Verify highlighted camps"
    }
  }
  
  const { email, password } = validatedLoginFields.data;
  
  try {
    const response = await fetch(`${backend_url}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    if (!response.ok) {
      return {
        errors: data.message,
        message: "Failed to authenticate. Try again."
      }
    }
    
    // TODO: set cookies after successfull authentication
    successfullLogin = true;
    
  } catch (e) {
    return {
      errors: e,
      message: "Failed while trying to connect to server. Try again later."
    }
  }
  
  if (successfullLogin) {
    redirect("/")
  }
  
}