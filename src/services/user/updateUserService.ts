'use server';

import { updateUserSchema } from '@/schemas/auth/updateUserSchema';
import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import {
  USER_UPDATE_FAILED_MESSAGE,
  UNAUTHENTICATED_MESSAGE,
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
    throw new Error(
      resolveApiErrorMessage(e, USER_UPDATE_FAILED_MESSAGE, {
        byKind: { auth: UNAUTHENTICATED_MESSAGE },
      }),
    );
  }
}
