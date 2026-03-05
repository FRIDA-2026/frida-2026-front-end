"use server";

import { loginSchema } from "@/schemas/loginSchema";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { z } from "zod";
import { loginState } from "@/models/handleLogin";
import { loginRequest } from "@/services/authService";

export default async function handleLogin(prevState: loginState | null, formData: FormData): Promise<loginState>{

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
    const data = await loginRequest({ email, password });
    
    const cookieStore = await cookies();
    cookieStore.set("auth_token", data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60, // Token expires after one hour
    });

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
