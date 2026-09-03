'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import {
  ACCOUNT_ACTIVATION_FAILED_MESSAGE,
  ACCOUNT_ALREADY_ACTIVATED_MESSAGE,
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
    throw new Error(
      resolveApiErrorMessage(error, ACCOUNT_ACTIVATION_FAILED_MESSAGE, {
        byStatus: {
          400: ACCOUNT_ALREADY_ACTIVATED_MESSAGE,
          404: ACCOUNT_ALREADY_ACTIVATED_MESSAGE,
        },
      }),
    );
  }
}
