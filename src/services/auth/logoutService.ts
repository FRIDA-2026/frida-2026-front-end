'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';

export async function logoutRequest(_refreshToken: string): Promise<void> {
  try {
    await apiServerFetch('/api/v1/auth/logout', {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    if (error instanceof ApiServerError && error.kind === 'network') {
      throw new Error(
        'Unable to connect to the server. Please try again later.',
      );
    }
    throw new Error('Logout failed. Please try again later.');
  }
}
