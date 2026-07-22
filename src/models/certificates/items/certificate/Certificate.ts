export interface Certificate {
  id: number;
  certificate_identifier: string;
  dataset_id: number;
  dataset_name: string;
  algorithm: string;
  certificate_type: 'ANONYMIZATION' | 'DELETION';
  status: string;
  hash_sha256: string;
  execution_timestamp: string;
  created_at: string;
  updated_at: string;
}
