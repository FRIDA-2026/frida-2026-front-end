import { TaskStatus } from '@/models/dataset/TaskStatus';

export interface TaskProgressData {
  task_id: string;
  type: string;
  status: TaskStatus;
  result?: unknown;
  meta_data?: {
    progress?: number;
    stage?: string;
    dataset_id?: number;
    user_id?: number;
    file_size_mb?: number;
  };
}
