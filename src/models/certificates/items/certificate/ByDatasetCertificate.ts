export interface ByDatasetCertificate {
  id: number;
  certificate_identifier: string;
  certificate_type: 'ANONYMIZATION' | 'DELETION';
  status: string;
  execution_timestamp: string;
  hash_sha256: string;
}
