import { apiClientFetch } from '@/lib/apiClientFetch';

export default async function handleAnonymizeDataset(
  dataset_id: string,
  algorithm: string,
  columns: string[],
  file: File,
  params: Record<string, string>,
  setIsPending: (isPending: boolean) => void,
  setSubmittedTaskId: (taskId: string | null) => void,
) {
  const payload = new FormData();
  payload.append('dataset_id', dataset_id);
  payload.append('algorithm', algorithm);
  payload.append('columns', JSON.stringify(columns));
  payload.append('csv_file', file);
  Object.entries(params).forEach(([key, value]) => {
    payload.append(key, value);
  });

  try {
    setIsPending(true);
    const res = await apiClientFetch<{
      ok: boolean;
      task_id?: string;
      message?: string;
    }>('/api/anonymization/submit', {
      method: 'POST',
      body: payload,
      skipContentType: true,
    });

    if (res.task_id) {
      setSubmittedTaskId(res.task_id);
    } else {
      await new Promise((r) => setTimeout(r, 1000));
      window.location.href = '/datasets?view=all';
    }
  } catch (error) {
    console.log(error);
  } finally {
    setIsPending(false);
  }
}
