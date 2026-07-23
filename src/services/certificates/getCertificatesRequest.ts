'use server';

import { ApiServerError, apiServerFetch } from '@/lib/apiServerFetch';
import { GetCertificatesByDatasetResponse } from '@/models/certificates/GetCertificatesByDatasetResponse';
import { CertificateFilters } from '@/schemas/certificates/certificateFilterSchema';

export async function getCertificatesByDatasetRequest(
  filters: CertificateFilters,
): Promise<GetCertificatesByDatasetResponse> {
  const page = filters.offset / filters.limit + 1;
  const searchParams = new URLSearchParams({
    limit: String(filters.limit),
    page: String(page),
    order: filters.order,
  });

  if (filters.dataset_name) {
    searchParams.set('dataset_name', filters.dataset_name);
  }

  if (filters.certificate_type) {
    searchParams.set('certificate_type', filters.certificate_type);
  }

  if (filters.algorithm) {
    searchParams.set('algorithm', filters.algorithm);
  }

  const endpoint = `/api/v1/certificates/by-dataset?${searchParams.toString()}`;

  try {
    const response: GetCertificatesByDatasetResponse = await apiServerFetch(
      endpoint,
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
