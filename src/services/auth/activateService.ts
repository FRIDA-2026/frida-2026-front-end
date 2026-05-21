'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';

export async function activateRequest(token: string): Promise<void> {
  try {
    await apiServerFetch('/api/v1/users/activate/', {
      method: 'POST',
      body: JSON.stringify({ token }),
      cache: 'no-store',
      skipAuth: true,
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    if (error instanceof ApiServerError) {
      if (error.kind === 'network') {
        throw new Error('Failed to connect to server. Try again later.');
      }
      if (
        error.kind === 'http' &&
        (error.status === 400 || error.status === 404)
      ) {
        throw new Error(
          'Your account is already activated or the token is invalid.',
        );
      }
    }
    throw new Error('Failed to activate account. Try again later.');
  }
}
