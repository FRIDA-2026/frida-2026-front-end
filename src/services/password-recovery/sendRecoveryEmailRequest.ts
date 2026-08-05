'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';
import { CONNECTION_ERROR_MESSAGE, isNetworkError } from '@/lib/http/errors';

export async function sendRecoveryEmailRequest(email: string): Promise<void> {
  try {
    await apiServerFetch('/api/v1/users/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
      cache: 'no-store',
      skipAuth: true,
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    if (error instanceof ApiServerError) {
      if (isNetworkError(error)) {
        throw new Error(CONNECTION_ERROR_MESSAGE);
      }
    }
    throw new Error('Unable to send the email. Please try again later.');
  }
}
