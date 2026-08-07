'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import { PASSWORD_UPDATE_FAILED_MESSAGE } from '@/lib/http/messages';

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
    throw new Error(
      resolveApiErrorMessage(error, PASSWORD_UPDATE_FAILED_MESSAGE),
    );
  }
}
