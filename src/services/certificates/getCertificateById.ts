'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import { CERTIFICATES_FETCH_FAILED_MESSAGE } from '@/lib/http/messages';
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
    throw new Error(
      resolveApiErrorMessage(error, CERTIFICATES_FETCH_FAILED_MESSAGE),
    );
  }
}
