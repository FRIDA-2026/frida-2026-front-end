'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveAnonymizationError } from './anonymizationError';
import type { ListProfilesResponse } from '@/models/anonymization/PrivacyProfile';

export async function listProfilesRequest(
  page: number = 1,
  pageSize: number = 50,
): Promise<ListProfilesResponse> {
  try {
    const searchParams = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });

    return await apiServerFetch<ListProfilesResponse>(
      `/api/v1/profiles/?${searchParams.toString()}`,
      {
        method: 'GET',
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      },
    );
  } catch (e) {
    resolveAnonymizationError(e, 'Failed to load privacy profiles.');
  }
}
