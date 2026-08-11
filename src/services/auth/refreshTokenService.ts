'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { apiErrorKind } from '@/lib/http/errors';
import { CONNECTION_ERROR_MESSAGE } from '@/lib/http/messages';
import type { LoginResponse } from '@/models/LoginResponse';

export async function refreshTokens(
  refreshToken: string,
): Promise<LoginResponse | null> {
  try {
    return await apiServerFetch<LoginResponse>('/api/v1/auth/refresh-token', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: 'no-store',
      skipAuth: true,
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    if (apiErrorKind(error) === 'network') {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }
    return null;
  }
}
