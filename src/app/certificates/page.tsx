import ListCertificatesPage from '@/components/pages/certificates/ListCertificatesPage';
import { GetCertificatesByDatasetResponse } from '@/models/certificates/GetCertificatesByDatasetResponse';
import { getCertificatesRequest } from '@/services/certificates/getCertificatesRequest';
import { listAnonymizationAlgorithmsRequest } from '@/services/dataset/AlgorithmsService';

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
  console.log(filters);
  console.log(certificates);

  return (
    <ListCertificatesPage anonymization_algorithms={anonymization_algorithms} />
  );
}
