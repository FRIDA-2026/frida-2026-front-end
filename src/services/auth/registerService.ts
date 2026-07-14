'use server';

import { registerSchema } from '@/schemas/auth/registerSchema';
import { apiServerFetch } from '@/lib/apiServerFetch';
import type { z } from 'zod';

export async function registerRequest(
  fields: z.infer<typeof registerSchema>,
): Promise<unknown> {
  return apiServerFetch('/api/v1/users/register', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify(fields),
    cache: 'no-store',
  });
}
