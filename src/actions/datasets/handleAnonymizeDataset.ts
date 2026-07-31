import { apiClientFetch } from '@/lib/apiClientFetch';

export type AnonymizationResult =
  | { type: 'success'; taskId?: string }
  | { type: 'fail'; error: string };

export default async function handleAnonymizeDataset(
  payload: FormData,
  configuration_mode: string,
): Promise<AnonymizationResult> {
  if (configuration_mode === 'guided') {
    console.log(payload);
    return { type: 'success' };
  } else {
    try {
      const res = await apiClientFetch<{ task_id?: string }>(
        '/api/anonymization/submit',
        {
          method: 'POST',
          body: payload,
          skipContentType: true,
        },
      );
      return { type: 'success', taskId: res.task_id };
    } catch (e) {
      return {
        type: 'fail',
        error:
          e instanceof Error
            ? e.message
            : 'An unexpected error occurred. Please try again.',
      };
    }
  }
}
