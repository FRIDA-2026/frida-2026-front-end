import { apiClientFetch } from '@/lib/apiClientFetch';

export async function getActiveTask(
  datasetId: number,
): Promise<{ task_id?: string }> {
  return apiClientFetch<{ task_id?: string }>(
    `/api/datasets/${datasetId}/active-task`,
  );
}
