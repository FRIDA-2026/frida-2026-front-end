'use server';

import { loginSchema } from '@/schemas/auth/loginSchema';
import type { LoginResponse } from '@/models/LoginResponse';
import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import {
  AUTHENTICATION_FAILED_MESSAGE,
  LOGIN_FAILED_MESSAGE,
} from '@/lib/http/messages';
import type { z } from 'zod';

export async function loginRequest(
  credentials: z.infer<typeof loginSchema>,
): Promise<LoginResponse> {
  try {
    return await apiServerFetch<LoginResponse>('/api/v1/auth/login', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify(credentials),
      cache: 'no-store',
    });
  } catch (e) {
    throw new Error(
      resolveApiErrorMessage(e, LOGIN_FAILED_MESSAGE, {
        byStatus: { 401: AUTHENTICATION_FAILED_MESSAGE },
      }),
    );
  }
}
