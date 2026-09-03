'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';
import { resolveAnonymizationError } from './anonymizationError';

export async function AnonymizeWithProfile(
  columns: string[],
  dataset_id: number,
  profile_id: number,
) {
  try {
    return await apiServerFetch(
      `/api/v1/anonymization/${dataset_id}/anonymize-with-profile`,
      {
        method: 'POST',
        body: JSON.stringify({ columns, profile_id, dataset_id }),
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      },
    );
  } catch (e) {
    resolveAnonymizationError(e, 'Failed to anonymize dataset');
  }
}
