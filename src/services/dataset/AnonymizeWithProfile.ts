'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { AnonymizationResponse } from '@/models/dataset/Anonymization';
import { resolveAnonymizationError } from './anonymizationError';

export async function AnonymizeWithProfile(
  dataset_id: number,
  profile_id: number,
  columns: string[],
): Promise<AnonymizationResponse> {
  try {
    return await apiServerFetch(
      `/api/v1/anonymization/${dataset_id}/anonymize-with-profile`,
      {
        method: 'POST',
        body: JSON.stringify({ dataset_id, profile_id, columns }),
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      },
    );
  } catch (e) {
    resolveAnonymizationError(e, 'test');
  }
}
