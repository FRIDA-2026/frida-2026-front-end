'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';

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
      if (error.kind === 'network') {
        throw new Error(
          'Unable to connect to the server. Please try again later.',
        );
      }
    }
    throw new Error('Unable to send the email. Please try again later.');
  }
}
