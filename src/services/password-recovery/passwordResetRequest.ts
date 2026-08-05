'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';
import { isNetworkError } from '@/lib/http/errors';
import {
  CONNECTION_ERROR_MESSAGE,
  PASSWORD_UPDATE_FAILED_MESSAGE,
} from '@/lib/http/messages';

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
      if (isNetworkError(error)) {
        throw new Error(CONNECTION_ERROR_MESSAGE);
      }
    }
    throw new Error(PASSWORD_UPDATE_FAILED_MESSAGE);
  }
}
