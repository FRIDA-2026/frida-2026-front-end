'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';
import { isNetworkError } from '@/lib/http/errors';
import {
  ACCOUNT_ACTIVATION_FAILED_MESSAGE,
  ACCOUNT_ALREADY_ACTIVATED_MESSAGE,
  CONNECTION_ERROR_MESSAGE,
} from '@/lib/http/messages';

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
        throw new Error(ACCOUNT_ALREADY_ACTIVATED_MESSAGE);
      }
    }
    throw new Error(ACCOUNT_ACTIVATION_FAILED_MESSAGE);
  }
}
