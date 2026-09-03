'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import { EMAIL_SEND_FAILED_MESSAGE } from '@/lib/http/messages';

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
    throw new Error(resolveApiErrorMessage(error, EMAIL_SEND_FAILED_MESSAGE));
  }
}
