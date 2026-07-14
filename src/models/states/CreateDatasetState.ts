export interface CreateDatasetSuccess {
  type: 'success';
  datasetId: string;
}

export interface CreateDatasetFail {
  type: 'fail';
  error?: string;
  details?: {
    [key: string]: { errors: string[] };
  };
}

export type CreateDatasetState = CreateDatasetSuccess | CreateDatasetFail;
