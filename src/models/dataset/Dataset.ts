import { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';


export type Dataset = GetDatasetResponse;

export interface PaginatedDatasetResponse {
  total: number;
  limit: number;
  offset: number;
  items: GetDatasetResponse[];
}