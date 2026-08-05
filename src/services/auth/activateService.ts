'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';
import { CONNECTION_ERROR_MESSAGE, isNetworkError } from '@/lib/http/errors';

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
      if (isNetworkError(error)) {
        throw new Error(CONNECTION_ERROR_MESSAGE);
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
    throw new Error('Account activation failed. Please try again later.');
  }
}
