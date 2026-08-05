'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { isNetworkError } from '@/lib/http/errors';
import {
  CONNECTION_ERROR_MESSAGE,
  EMAIL_RESEND_FAILED_MESSAGE,
} from '@/lib/http/messages';

export async function resendVerificationEmail(email: string) {
  try {
    await apiServerFetch('/api/v1/users/resend-activation', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ email }),
      cache: 'no-store',
    });
    return true;
  } catch (e) {
    if (isNetworkError(e)) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }
    throw new Error(EMAIL_RESEND_FAILED_MESSAGE);
  }
}
