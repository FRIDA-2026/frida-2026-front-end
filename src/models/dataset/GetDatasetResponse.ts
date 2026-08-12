import { UserDataset } from '../user';
import { FileFormat } from './DatasetFileFormats';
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
  original_format: FileFormat;
  anonymization_algorithm?: string;
}
