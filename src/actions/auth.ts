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
      errors: z.treeifyError(validatedLoginFields.error).properties,
      message: "Invalid data. Verify highlighted fields",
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
    const message = e instanceof Error
      ? e.message
      : "Something went wrong."
    return {
      errors: message,
      message: message
    };
  }

  if (successfulLogin) {
    redirect("/");
  }
  
  return {}
}
