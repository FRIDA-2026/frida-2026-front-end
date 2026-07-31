import { apiClientFetch } from '@/lib/apiClientFetch';

export function submitAnonymization(payload: FormData) {
  return apiClientFetch<{ task_id?: string }>('/api/anonymization/submit', {
    method: 'POST',
    body: payload,
    skipContentType: true,
  });
}
