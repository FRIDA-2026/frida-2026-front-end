'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';
import { isNetworkError } from '@/lib/http/errors';
import {
  CONNECTION_ERROR_MESSAGE,
  EMAIL_SEND_FAILED_MESSAGE,
} from '@/lib/http/messages';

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
    throw new Error(EMAIL_SEND_FAILED_MESSAGE);
  }
}
