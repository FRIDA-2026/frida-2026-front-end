import AnonymizationForm from '../../../../components/pages/datasets/anonymize/AnonymizationForm';
import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
import { getMe } from '@/services/user/getMe';
import { getDatasetById } from '@/services/dataset/getDatasetById';
import { notFound } from 'next/navigation';
import { listAnonymizationAlgorithmsRequest } from '@/services/dataset/AlgorithmsService';
import NotFound from '@/app/not-found';

type Params = Promise<{ datasetId: string }>;

export default async function AnonymizationPage(props: { params: Params }) {
  const params = await props.params;
  const datasetId = Number(params.datasetId);

  if (!Number.isInteger(datasetId) || datasetId <= 0) return notFound();

  const user = await getMe();
  const dataset = await getDatasetById(datasetId);

  if (!dataset || dataset.uploaded_by.id !== user.id) return notFound();

  const initialAlgorithms: AnonymizationAlgorithm[] =
    await listAnonymizationAlgorithmsRequest();

  if (initialAlgorithms.length <= 0) return NotFound();

  return (
    <AnonymizationForm
      initialAlgorithms={initialAlgorithms}
      initialDatasetId={params.datasetId}
    />
  );
}
