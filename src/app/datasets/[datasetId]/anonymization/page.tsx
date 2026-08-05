import AnonymizationForm from './AnonymizationForm';
import { apiServerFetch } from '@/lib/apiServerFetch';
import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
import { getMe } from '@/services/user/getMe';
import { getDatasetById } from '@/services/dataset/getDatasetById';
import { guardAuthError } from '@/lib/nav/guardAuthError';
import { notFound } from 'next/navigation';
import type { User } from '@/models/user';
import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';

type Params = Promise<{ datasetId: string }>;

export default async function AnonymizationPage(props: { params: Params }) {
  const params = await props.params;
  const datasetId = Number(params.datasetId);

  if (!Number.isInteger(datasetId) || datasetId <= 0) {
    notFound();
  }

  let currentUser: Pick<User, 'id'>;
  let dataset: GetDatasetResponse | null;

  try {
    [currentUser, dataset] = await Promise.all([
      getMe(),
      getDatasetById(datasetId),
    ]);
  } catch (e) {
    guardAuthError(e);
  }

  if (!dataset || dataset.uploaded_by.id !== currentUser.id) {
    notFound();
  }

  let initialAlgorithms: AnonymizationAlgorithm[] = [];

  try {
    initialAlgorithms = await apiServerFetch<AnonymizationAlgorithm[]>(
      '/api/v1/anonymization/algorithms',
      {
        method: 'GET',
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      },
    );
  } catch {
    initialAlgorithms = [];
  }

  return (
    <AnonymizationForm
      initialAlgorithms={initialAlgorithms}
      initialDatasetId={params.datasetId}
    />
  );
}
