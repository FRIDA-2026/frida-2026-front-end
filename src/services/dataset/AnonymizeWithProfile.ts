'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { AnonymizationResponse } from '@/models/dataset/Anonymization';
import { resolveAnonymizationError } from './anonymizationError';
import { FAILED_TO_ANONYMIZE_MESSAGE } from '@/lib/http/messages';

//eslint-disable-next-line complexity
export async function AnonymizeWithProfile(
  dataset_id: number,
  profile_id: number,
  columns: string[],
): Promise<AnonymizationResponse> {
  return apiServerFetch<AnonymizationResponse>(
    `/api/v1/anonymization/${dataset_id}/anonymize-with-profile`,
    {
      method: 'POST',
      body: JSON.stringify({ dataset_id, profile_id, columns }),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    },
  ).catch((e) => resolveAnonymizationError(e, FAILED_TO_ANONYMIZE_MESSAGE));
}
