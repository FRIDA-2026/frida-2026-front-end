import 'server-only';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveAnonymizationError } from './anonymizationError';
import type { ListProfilesResponse } from '@/models/anonymization/PrivacyProfile';
import { PROFILES_FETCH_FAILED_MESSAGE } from '@/lib/http/messages';

export function listProfilesRequest(
  page: number = 1,
  pageSize: number = 50,
): Promise<ListProfilesResponse> {
  const searchParams = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });

  return apiServerFetch<ListProfilesResponse>(
    `/api/v1/profiles/?${searchParams.toString()}`,
    { signal: AbortSignal.timeout(8000) },
  ).catch((e) => {
    return resolveAnonymizationError(e, PROFILES_FETCH_FAILED_MESSAGE);
  });
}
