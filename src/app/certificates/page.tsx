import ListCertificatesPage from '@/components/pages/certificates/ListCertificatesPage';
import { GetCertificatesByDatasetResponse } from '@/models/certificates/GetCertificatesByDatasetResponse';
import { getCertificatesRequest } from '@/services/certificates/getCertificatesRequest';
import { listAnonymizationAlgorithmsRequest } from '@/services/dataset/AlgorithmsService';
import { getCertificatesById } from '@/services/certificates/getCertificateById';

export default async function CertificatesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const anonymization_algorithms = await listAnonymizationAlgorithmsRequest();
  const filters: {
    [key: string]: string | string[] | undefined;
  } = await searchParams;

  const certificates: GetCertificatesByDatasetResponse =
    await getCertificatesRequest(filters);

  const data: GetCertificatesByDatasetResponse = {
    total: 2,
    limit: 10,
    offset: 0,
    items: [
      {
        dataset_id: 42,
        dataset_name: 'Pesquisa IBGE 2026',
        dataset_keywords: ['censo', 'pesquisa'],
        dataset_algorithm: 'k-anonymity',
        anonymization_certificate: {
          id: 315,
          certificate_identifier: 'b2c3d4e5-...',
          certificate_type: 'ANONYMIZATION',
          status: 'COMPLETED',
          execution_timestamp: '2026-06-20T14:15:00Z',
          hash_sha256: 'a7ffc6f8bf1e...',
        },
        deletion_certificate: {
          id: 316,
          certificate_identifier: 'c3d4e5f6-...',
          certificate_type: 'DELETION',
          status: 'COMPLETED',
          execution_timestamp: '2026-07-18T09:00:00Z',
          hash_sha256: 'cdc76e5c9914...',
        },
      },
      {
        dataset_id: 10,
        dataset_name: 'Dataset Deletado (Órfão)',
        dataset_keywords: [],
        dataset_algorithm: 'differential-privacy',
        anonymization_certificate: {
          id: 88,
          certificate_identifier: 'd4e5f6a7-...',
          certificate_type: 'ANONYMIZATION',
          status: 'COMPLETED',
          execution_timestamp: '2026-03-10T11:45:00Z',
          hash_sha256: '3b5d5c371295...',
        },
        deletion_certificate: null,
      },
    ],
  };
  console.log(filters);
  console.log(certificates);

  return (
    <ListCertificatesPage
      handleOnClick={getCertificatesById}
      data={data}
      anonymization_algorithms={anonymization_algorithms}
    />
  );
}
