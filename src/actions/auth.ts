'use server'

import { loginSchema } from '@/schemas/loginSchema';
import { z } from 'zod';

export default async function handleLogin(prevState: any, formData: FormData) {
  const backend_url = process.env.BACKEND_URL;
  
  const rawData = Object.fromEntries(formData.entries());
  const validatedLoginFields = loginSchema.safeParse(rawData);
  
  if (!validatedLoginFields.success) {
    return {
      errors: z.treeifyError(validatedLoginFields.error).properties,
      message: 'Dados inválidos. Verifique os campos.'
    }
  }
  
  const { email, password } = validatedLoginFields.data;
  
  try {
    const response = await fetch(`${backend_url}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    if (!response.ok) {
      return {
        error: data.message,
        message: 'Falha ao autenticar. Tente novamente.'
      }
    }
    
    // Success.
    
  } catch (e) {
    return {
      message: 'Falha ao conectar com o servidor. Tente novamente mais tarde.'
    }
  }

}