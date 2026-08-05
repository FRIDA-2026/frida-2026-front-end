'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { CONNECTION_ERROR_MESSAGE, isNetworkError } from '@/lib/http/errors';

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
    throw new Error('Unable to resend the email. Please try again later.');
  }
}
