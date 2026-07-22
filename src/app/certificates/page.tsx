import ListCertificatesPage from '@/components/pages/certificates/ListCertificatesPage';
import { GetCertificatesByDatasetResponse } from '@/models/certificates/GetCertificatesByDatasetResponse';
import { listAnonymizationAlgorithmsRequest } from '@/services/dataset/AlgorithmsService';
import { getCertificatesById } from '@/services/certificates/getCertificateById';
import { getCertificatesByDatasetRequest } from '@/services/certificates/getCertificatesRequest';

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
    await getCertificatesByDatasetRequest(filters);

  return (
    <ListCertificatesPage
      handleOnClick={getCertificatesById}
      data={certificates}
      anonymization_algorithms={anonymization_algorithms}
    />
  );
}
