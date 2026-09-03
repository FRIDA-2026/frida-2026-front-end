import { TaskStatus } from '@/models/dataset/TaskStatus';

export interface UploadDatasetResponse {
  status: TaskStatus;
  task_id: string;
  message: string;
}
