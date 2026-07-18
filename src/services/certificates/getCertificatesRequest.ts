'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';

export async function getCertificatesRequest(
  filters: Record<string, string | string[] | undefined>,
): Promise<void> {
  const searchParams = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === '') return;

    if (Array.isArray(value)) {
      value.forEach((item) => searchParams.append(key, item));
    } else {
      searchParams.set(key, value);
    }
  });

  const query = searchParams.toString();
  const endpoint = `/api/v1/certificates${query ? `?${query}` : ''}`;
  console.log(endpoint);

  try {
    await apiServerFetch(endpoint, {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    if (error instanceof ApiServerError) {
      if (error.kind === 'network') {
        throw new Error(
          'Unable to connect to the server. Please try again later.',
        );
      }
    }
    throw new Error('Failed to fetch certificates. Please try again later.');
  }
}
