'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import { EMAIL_RESEND_FAILED_MESSAGE } from '@/lib/http/messages';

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
    throw new Error(resolveApiErrorMessage(e, EMAIL_RESEND_FAILED_MESSAGE));
  }
}
