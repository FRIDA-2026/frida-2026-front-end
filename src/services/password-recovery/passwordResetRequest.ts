'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';

export async function passwordResetRequest(
  token: string,
  new_password: string,
  new_password_confirmation: string,
): Promise<void> {
  try {
    await apiServerFetch('/api/v1/users/reset-password', {
      method: 'POST',
      body: JSON.stringify({
        token,
        new_password,
        new_password_confirmation,
      }),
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
    throw new Error('Password update failed. Please try again later.');
  }
}
