'use server';

import { updateUserSchema } from '@/schemas/auth/updateUserSchema';
import { apiServerFetch, ApiServerError } from '@/lib/apiServerFetch';
import type { z } from 'zod';

export async function updateUserRequest(
  fields: z.infer<typeof updateUserSchema>,
  id: number,
): Promise<unknown> {
  try {
    return await apiServerFetch(`/api/v1/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(fields),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
  } catch (e) {
    if (e instanceof ApiServerError && e.kind === 'auth') {
      throw new Error('You must be logged in to perform this action.');
    }
    if (e instanceof ApiServerError && e.kind === 'network') {
      throw new Error(
        'Unable to connect to the server. Please try again later.',
      );
    }
    throw new Error('User update failed. Please try again later.');
  }
}
