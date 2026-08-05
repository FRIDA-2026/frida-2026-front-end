'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { isNetworkError } from '@/lib/http/errors';
import {
  CONNECTION_ERROR_MESSAGE,
  LOGOUT_FAILED_MESSAGE,
} from '@/lib/http/messages';

export async function logoutRequest(_refreshToken: string): Promise<void> {
  try {
    await apiServerFetch('/api/v1/auth/logout', {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    if (isNetworkError(error)) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }
    throw new Error(LOGOUT_FAILED_MESSAGE);
  }
}
