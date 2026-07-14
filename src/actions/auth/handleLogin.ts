'use server';

import { loginSchema } from '@/schemas/auth/loginSchema';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { LoginResponse } from '@/models/LoginResponse';
import { loginRequest } from '@/services/auth/loginService';
import { setAuthCookies } from '@/lib/auth/cookies';
import { getSafeRedirect } from '@/lib/nav/getSafeRedirect';
import { AuthState } from '@/models/states/AuthState';

export default async function handleLogin(
  prevState: AuthState | null,
  formData: FormData,
): Promise<AuthState> {
  const rawData = Object.fromEntries(formData.entries());
  const validatedLoginFields = loginSchema.safeParse(rawData);

  if (!validatedLoginFields.success) {
    return {
      type: 'fail',
      error: 'Please check the highlighted fields.',
      details: z.treeifyError(validatedLoginFields.error).properties,
    };
  }

  const { email, password } = validatedLoginFields.data;

  try {
    const data: LoginResponse = await loginRequest({ email, password });
    await setAuthCookies(data);
  } catch (e) {
    const error =
      e instanceof Error
        ? e.message
        : 'An unexpected error occurred. Please try again.';
    return {
      type: 'fail',
      error: error,
    };
  }

  const redirectTo = getSafeRedirect(formData.get('redirect') as string | null);
  redirect(redirectTo);
}
