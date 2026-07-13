'use server';

import { apiServerFetch, ApiServerError } from '@/lib/apiServerFetch';
import type { GetUserResponse } from '@/models/GetUserResponse';

export async function getUserById(id: string): Promise<GetUserResponse | null> {
  try {
    return await apiServerFetch<GetUserResponse>(`/api/v1/users/${id}`, {
      method: 'GET',
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
  } catch (e) {
    if (e instanceof ApiServerError && e.kind === 'http' && e.status === 404) {
      return null;
    }
    throw e instanceof Error
      ? e
      : new Error('An unexpected error occurred. Please try again.');
  }
}
