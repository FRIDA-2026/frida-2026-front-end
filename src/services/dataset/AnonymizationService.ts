'use server';

import { apiServerFetch } from '@/lib/apiServerFetch';

import type { AnonymizationPayload } from '@/models/anonymization/AnonymizationPayload';

import { resolveAnonymizationError } from './anonymizationError';

export async function runAnonymizationRequest(
  datasetId: number,
  payload: AnonymizationPayload,
): Promise<{ task_id?: string; [key: string]: unknown }> {
  const formData = new FormData();

  formData.append('file', payload.file);

  payload.columns.forEach((column) => {
    formData.append('columns', column);
  });

  Object.entries(payload.params).forEach(([key, value]) => {
    formData.append(key, String(value));
  });

  try {
    return await apiServerFetch(
      `/api/v1/anonymization/${datasetId}/${payload.algorithm}`,
      {
        method: 'POST',
        body: formData,
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      },
    );
  } catch (e) {
    resolveAnonymizationError(
      e,
      `Failed to anonymize dataset with ${payload.algorithm} algorithm.`,
    );
  }
}
