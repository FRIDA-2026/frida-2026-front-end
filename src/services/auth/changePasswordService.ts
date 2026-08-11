'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { changePasswordSchema } from '@/schemas/auth/changePasswordSchema';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import {
  AUTHENTICATION_FAILED_MESSAGE,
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
    throw new Error(
      resolveApiErrorMessage(e, PASSWORD_UPDATE_FAILED_MESSAGE, {
        byStatus: { 401: AUTHENTICATION_FAILED_MESSAGE },
      }),
    );
  }
}
