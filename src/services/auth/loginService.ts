import { loginSchema } from '@/schemas/loginSchema';
import { LoginResponse } from '@/models/LoginResponse';
import { z } from 'zod';

export async function loginRequest(credentials: z.infer<typeof loginSchema>): Promise<LoginResponse> {
  const BACKEND_URL = process.env.BACKEND_URL;
  
  if (!BACKEND_URL) {
    throw new Error("BACKEND_URL environment variable was not set");
  }
  
  const response = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();
  if (!response.ok) {
    if (data.error.status === 401) {
      throw new Error('Failed to authenticate. Try again.');
    } else {
      throw new Error('Failed to connect to server. Try again later.');
    }
  }

  return data;
}
