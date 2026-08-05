'use server';

import { updateUserSchema } from '@/schemas/auth/updateUserSchema';
import { apiServerFetch, ApiServerError } from '@/lib/apiServerFetch';
import { isNetworkError } from '@/lib/http/errors';
import {
  CONNECTION_ERROR_MESSAGE,
  UNAUTHENTICATED_MESSAGE,
  USER_UPDATE_FAILED_MESSAGE,
} from '@/lib/http/messages';
import type { z } from 'zod';

export async function updateUserRequest(
  fields: z.infer<typeof updateUserSchema>,
  id: number,
) {
  try {
    return await apiServerFetch(`/api/v1/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(fields),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
  } catch (e) {
    if (e instanceof ApiServerError && e.kind === 'auth') {
      throw new Error(UNAUTHENTICATED_MESSAGE);
    }
    if (isNetworkError(e)) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }
    throw new Error(USER_UPDATE_FAILED_MESSAGE);
  }
}
