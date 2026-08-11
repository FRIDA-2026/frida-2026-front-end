'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import { LOGOUT_FAILED_MESSAGE } from '@/lib/http/messages';

export async function logoutRequest(_refreshToken: string): Promise<void> {
  try {
    await apiServerFetch('/api/v1/auth/logout', {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    throw new Error(resolveApiErrorMessage(error, LOGOUT_FAILED_MESSAGE));
  }
}
