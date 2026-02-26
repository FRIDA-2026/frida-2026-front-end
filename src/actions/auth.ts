'use server'

import { loginSchema } from "@/schemas/loginSchema";
import { z } from "zod";

export default async function handleLogin(prevState: any, formData: FormData) {
  
  const rawData = Object.fromEntries(formData.entries());
  const validatedLoginFields = loginSchema.safeParse(rawData);
  
  if (!validatedLoginFields.success) {
    return {
      errors: z.treeifyError(validatedLoginFields.error).properties,
      message: "Dados inválidos. Verifique os campos."
    }
  }
}