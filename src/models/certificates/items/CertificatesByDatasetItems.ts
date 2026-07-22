import { Certificate } from './certificate/certificate';

export interface CertificatesByDatasetItems {
  dataset_id: number;
  dataset_name: string;
  dataset_keywords: string[];
  dataset_algorithm: string;
  anonymization_certificate: Certificate | null;
  deletion_certificate: Certificate | null;
}
