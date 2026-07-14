import { apiClientFetch } from '@/lib/apiClientFetch';
import type { TaskData } from '@/models/task/TaskData';

export async function getTaskStatus(taskId: string): Promise<TaskData> {
  return apiClientFetch<TaskData>(`/api/tasks/${taskId}`);
}
