import { CertificatesByDatasetItems } from './items/CertificatesByDatasetItems';

export interface GetCertificatesByDatasetResponse {
  total: number;
  limit: number;
  offset: number;
  items: CertificatesByDatasetItems[];
}
