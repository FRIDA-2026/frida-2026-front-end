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
        throw new Error('Failed to connect to server. Try again later.');
      }
    }
    throw new Error("Failed to send E-mail. Try again later.");
  }
}