'use server';

import { apiServerFetch, ApiServerError } from '@/lib/apiServerFetch';

export async function resendVerificationEmail(email: string): Promise<true> {
  try {
    await apiServerFetch('/api/v1/users/resend-activation', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ email }),
      cache: 'no-store',
    });
    return true;
  } catch (e) {
    if (e instanceof ApiServerError && e.kind === 'network') {
      throw new Error(
        'Unable to connect to the server. Please try again later.',
      );
    }
    throw new Error('Unable to resend the email. Please try again later.');
  }
}
