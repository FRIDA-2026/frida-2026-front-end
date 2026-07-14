export interface TaskData {
  task_id: string;
  task_type: string;
  status: string;
  meta_data?: {
    progress?: number;
    stage?: string;
    dataset_id?: number;
    file_size_mb?: number;
  };
  error_message?: string | null;
}

export type TaskStage =
  | 'queued'
  | 'validating'
  | 'processing'
  | 'anonymizing'
  | 'saving'
  | 'complete';
