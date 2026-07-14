import { apiClientFetch } from '@/lib/apiClientFetch';

export async function submitAnonymization(
  payload: FormData,
): Promise<{ ok: boolean; task_id?: string; message?: string }> {
  return apiClientFetch<{ ok: boolean; task_id?: string; message?: string }>(
    '/api/anonymization/submit',
    {
      method: 'POST',
      body: payload,
      skipContentType: true,
    },
  );
}
