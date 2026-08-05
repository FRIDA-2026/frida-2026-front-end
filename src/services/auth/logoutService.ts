'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { CONNECTION_ERROR_MESSAGE, isNetworkError } from '@/lib/http/errors';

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
    throw new Error('Logout failed. Please try again later.');
  }
}
