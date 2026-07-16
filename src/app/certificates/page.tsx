import ListCertificatesPage from '@/components/pages/certificates/ListCertificatesPage';
import { listAnonymizationAlgorithmsRequest } from '@/services/dataset/AlgorithmsService';

export default async function CertificatesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const anonymization_algorithms = await listAnonymizationAlgorithmsRequest();
  const filters = await searchParams;
  console.log(filters);

  return (
    <ListCertificatesPage anonymization_algorithms={anonymization_algorithms} />
  );
}
