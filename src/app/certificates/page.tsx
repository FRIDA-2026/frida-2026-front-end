import ListCertificatesPage from '@/components/pages/certificates/ListCertificatesPage';
import { GetCertificatesByDatasetResponse } from '@/models/certificates/GetCertificatesByDatasetResponse';
import { listAnonymizationAlgorithmsRequest } from '@/services/dataset/AlgorithmsService';
import { getCertificatesById } from '@/services/certificates/getCertificateById';
import { getCertificatesByDatasetRequest } from '@/services/certificates/getCertificatesRequest';
import { certificateFiltersSchema } from '@/schemas/certificates/certificateFilterSchema';
import { redirect } from 'next/navigation';

export default async function CertificatesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const anonymization_algorithms = await listAnonymizationAlgorithmsRequest();
  const rawFilters = await searchParams;
  const parsedFilters = certificateFiltersSchema.safeParse(rawFilters);

  if (!parsedFilters.success) {
    redirect('/certificates');
  }

  const certificates: GetCertificatesByDatasetResponse =
    await getCertificatesByDatasetRequest(parsedFilters.data);

  return (
    <ListCertificatesPage
      handleOnClick={getCertificatesById}
      data={certificates}
      anonymization_algorithms={anonymization_algorithms}
    />
  );
}
