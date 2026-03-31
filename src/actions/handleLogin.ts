"use server";

import { loginSchema } from "@/schemas/loginSchema";
import { z } from "zod";
import { LoginState } from "@/models/auth/LoginState";
import { LoginResponse } from "@/models/LoginResponse";
import { loginRequest } from "@/services/auth/loginService";
import { setAuthCookies } from "@/lib/auth/cookies";

export default async function handleLogin(prevState: LoginState | null, formData: FormData): Promise<LoginState>{

  const rawData = Object.fromEntries(formData.entries());
  const validatedLoginFields = loginSchema.safeParse(rawData);


  if (!validatedLoginFields.success) {
    return {
      type: "fail",
      error: "Invalid data. Verify highlighted fields",
      details: z.treeifyError(validatedLoginFields.error).properties,
    };
  }

  const { email, password } = validatedLoginFields.data;

  try {
    const data: LoginResponse = await loginRequest({ email, password });
    await setAuthCookies(data);
    
  } catch (e) {
    const error = e instanceof Error
      ? e.message
      : "Something went wrong."
    return {
      type: "fail",
      error: error,
    };
  }

  return {
    type: "success",
  }
}
