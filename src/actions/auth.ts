"use server";

import { loginSchema } from "@/schemas/loginSchema";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { z } from "zod";
import { loginState } from "@/models/handleLogin";

export default async function handleLogin(prevState: loginState | null, formData: FormData): Promise<loginState>{

  const backend_url = process.env.BACKEND_URL;
  
  if (!backend_url) {
    return {
      errors: "BACKEND_URL environment variable not set",
      message: "BACKEND_URL environment variable not set"
    }
  }

  const rawData = Object.fromEntries(formData.entries());
  const validatedLoginFields = loginSchema.safeParse(rawData);

  let successfulLogin = false;

  if (!validatedLoginFields.success) {
    console.log(z.treeifyError(validatedLoginFields.error).properties);
    
    return {
      errors: z.treeifyError(validatedLoginFields.error).properties,
      message: "Invalid data. Verify highlighted fields",
    };
  }

  const { email, password } = validatedLoginFields.data;

  try {
    const response = await fetch(`${backend_url}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (!response.ok || !data.token) {
      return {
        errors: data.message,
        message: "Failed to authenticate. Try again.",
      };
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
  } catch (e) {
    return {
      errors: "Something went wrong",
      message: "Failed while trying to connect to server. Try again later.",
    };
  }

  if (successfulLogin) {
    redirect("/");
  }
  
  return {}
}
