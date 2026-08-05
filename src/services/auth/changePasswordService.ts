'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';
import { changePasswordSchema } from '@/schemas/auth/changePasswordSchema';
import { isNetworkError } from '@/lib/http/errors';
import {
  AUTHENTICATION_FAILED_MESSAGE,
  CONNECTION_ERROR_MESSAGE,
  PASSWORD_UPDATE_FAILED_MESSAGE,
} from '@/lib/http/messages';
import z from 'zod';

export async function changePasswordRequest(
  credentials: z.infer<typeof changePasswordSchema>,
) {
  try {
    return await apiServerFetch('/api/v1/users/change-password', {
      method: 'POST',
      body: JSON.stringify(credentials),
      cache: 'no-store',
    });
  } catch (e) {
    if (e instanceof ApiServerError) {
      if (isNetworkError(e)) {
        throw new Error(CONNECTION_ERROR_MESSAGE);
      }
      if (e.status === 401) {
        throw new Error(AUTHENTICATION_FAILED_MESSAGE);
      }
    }
    throw new Error(PASSWORD_UPDATE_FAILED_MESSAGE);
  }
}
