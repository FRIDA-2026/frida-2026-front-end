import { ByDatasetCertificate } from './certificate/ByDatasetCertificate';

export interface CertificatesByDatasetItems {
  dataset_id: number;
  dataset_name: string;
  dataset_keywords: string[];
  dataset_algorithm: string;
  anonymization_certificate: ByDatasetCertificate | null;
  deletion_certificate: ByDatasetCertificate | null;
}
