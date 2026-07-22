'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';
import { Certificate } from '@/models/certificates/items/certificate/Certificate';

export async function getCertificatesById(id: number): Promise<Certificate> {
  try {
    const response: Certificate = await apiServerFetch(
      `/api/v1/certificates/${id}`,
      {
        method: 'GET',
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      },
    );
    return response;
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
