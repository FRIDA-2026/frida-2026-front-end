'use server';

import { loginSchema } from '@/schemas/auth/loginSchema';
import type { LoginResponse } from '@/models/LoginResponse';
import { apiServerFetch, ApiServerError } from '@/lib/apiServerFetch';
import { isNetworkError } from '@/lib/http/errors';
import {
  AUTHENTICATION_FAILED_MESSAGE,
  CONNECTION_ERROR_MESSAGE,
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
    if (e instanceof ApiServerError) {
      if (isNetworkError(e)) {
        throw new Error(CONNECTION_ERROR_MESSAGE);
      }
      if (e.status === 401) {
        throw new Error(AUTHENTICATION_FAILED_MESSAGE);
      }
    }
    throw new Error(LOGIN_FAILED_MESSAGE);
  }
}
