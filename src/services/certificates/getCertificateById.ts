'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { CONNECTION_ERROR_MESSAGE, isNetworkError } from '@/lib/http/errors';
import { Certificate } from '@/models/certificates/items/certificate/Certificate';

export async function getCertificateById(id: number): Promise<Certificate> {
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
    if (isNetworkError(error)) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }
    throw new Error('Failed to fetch certificates. Please try again later.');
  }
}
