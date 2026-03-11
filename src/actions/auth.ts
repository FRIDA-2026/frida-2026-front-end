"use server";

import { loginSchema } from "@/schemas/loginSchema";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { z } from "zod";
import { LoginState } from "@/models/LoginState";
import { LoginResponse } from "@/models/LoginResponse";
import { loginRequest } from "@/services/authService";

export default async function handleLogin(prevState: LoginState | null, formData: FormData): Promise<LoginState>{

  const rawData = Object.fromEntries(formData.entries());
  const validatedLoginFields = loginSchema.safeParse(rawData);

  let successfulLogin = false;

  if (!validatedLoginFields.success) {
    return {
      error: "Invalid data. Verify highlighted fields",
      details: z.treeifyError(validatedLoginFields.error).properties,
    };
  }

  const { email, password } = validatedLoginFields.data;

  try {
    const data: LoginResponse = await loginRequest({ email, password });
    
    const cookieStore = await cookies();
    cookieStore.set("access_token", data.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60, // Access token expires after one hour
    });
    
    cookieStore.set("refresh_token", data.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7 // Refresh token expires after seven days
    })
    
    successfulLogin = true;
  } catch (e) {
    const error = e instanceof Error
      ? e.message
      : "Something went wrong."
    return {
      error: error,
    };
  }

  if (successfulLogin) {
    redirect("/");
  }
  
  return {}
}
