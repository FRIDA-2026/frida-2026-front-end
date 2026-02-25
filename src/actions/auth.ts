'use server'

import { loginSchema } from "@/schemas/loginSchema";

export default async function handleLogin(prevState: any, formData: FormData) {
  
  const rawData = Object.fromEntries(formData.entries());
  const validatedLoginFields = loginSchema.safeParse(rawData);
  
  if (validatedLoginFields.success) {
    console.log("Login Válido!");
  } else {
    console.log("Login Inválido!")
  }
}