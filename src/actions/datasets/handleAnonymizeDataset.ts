import { apiClientFetch } from '@/lib/apiClientFetch';

export type AnonymizationResult =
  | { type: 'success'; taskId?: string }
  | { type: 'fail'; error: string };

export default async function handleAnonymizeDataset(
  payload: FormData,
  configuration_mode: string,
): Promise<AnonymizationResult> {
  if (configuration_mode === 'guided')
    return Promise.resolve({ type: 'success' });
  return apiClientFetch<{ task_id?: string }>('/api/anonymization/submit', {
    method: 'POST',
    body: payload,
    skipContentType: true,
  })
    .then((res) => ({ type: 'success', taskId: res.task_id }) as const)
    .catch((e) => ({
      type: 'fail',
      error:
        e instanceof Error
          ? e.message
          : 'An unexpected error occurred. Please try again.',
    }));
}
