import { DatasetFormat } from '../api/contracts';
import { UserDataset } from '../user';
import { DatasetStatus } from './DatasetStatus';
import { Owner } from './Owner';

export interface GetDatasetResponse {
  id: number;
  title: string;
  abstract: string;
  description: string;
  keywords: string[];
  keywords_number: number;
  owners: Owner[];
  owners_number: number;
  image_url?: string;
  uploaded_by: UserDataset;
  is_deleted: boolean;
  status: DatasetStatus;
  original_format: DatasetFormat;
  anonymization_algorithm?: string;
  file_name?: string;
  file_size_mb?: number;
  file_size_bytes?: number;
}
