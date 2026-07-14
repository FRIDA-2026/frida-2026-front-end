import { apiClientFetch } from '@/lib/apiClientFetch';
import type { User } from '@/models/user';

export async function getMeClient(): Promise<User | null> {
  return apiClientFetch<User | null>('/api/me', {
    method: 'GET',
    cache: 'no-store',
    headers: {
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
    },
  });
}
