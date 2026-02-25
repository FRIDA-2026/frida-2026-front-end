'use server'

import { loginSchema } from "@/schemas/loginSchema";

export default async function handleLogin(prevState: any, formData: FormData) {
  
  const rawData = Object.fromEntries(formData.entries());
  const validatedLoginFields = loginSchema.safeParse(rawData);
  
  if (!validatedLoginFields.success) {
    return {
      errors: validatedLoginFields.error.flatten().fieldErrors,
      message: "Dados inválidos. Verifique os campos."
    }
  }
}