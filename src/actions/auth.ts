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
    
    if (!data.token) {
      return {
        errors: "Auth token not recieved from server.",
        message: "Auth token not recieved from server."
      }
    }

    const cookieStore = await cookies();
    cookieStore.set("auth_token", data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60, // Token expires after one hour
    });

    successfulLogin = true;
  } catch (e: any) {
    return {
      errors: e.message,
      message: e.message
    };
  }

  if (successfulLogin) {
    redirect("/");
  }
  
  return {}
}
