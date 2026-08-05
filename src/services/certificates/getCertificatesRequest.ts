'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import {
  CONNECTION_ERROR_MESSAGE,
  CERTIFICATES_FETCH_FAILED_MESSAGE,
} from '@/lib/http/messages';
import { isNetworkError } from '@/lib/http/errors';
import { GetCertificatesByDatasetResponse } from '@/models/certificates/GetCertificatesByDatasetResponse';
import { CertificateFilters } from '@/schemas/certificates/certificateFilterSchema';

function buildCertificatesQuery(filters: CertificateFilters): string {
  const searchParams = new URLSearchParams({
    limit: String(filters.per_page),
    page: String(filters.page),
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

  return searchParams.toString();
}

export async function getCertificatesByDatasetRequest(
  filters: CertificateFilters,
): Promise<GetCertificatesByDatasetResponse> {
  const endpoint = `/api/v1/certificates/by-dataset?${buildCertificatesQuery(filters)}`;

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
    if (isNetworkError(error)) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }
    throw new Error(CERTIFICATES_FETCH_FAILED_MESSAGE);
  }
}
