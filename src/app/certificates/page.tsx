import ListCertificatesPage from '@/components/pages/certificates/ListCertificatesPage';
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

  const certificates = await getCertificatesRequest(filters);
  console.log(filters);
  console.log(certificates);

  return (
    <ListCertificatesPage anonymization_algorithms={anonymization_algorithms} />
  );
}
