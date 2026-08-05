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

function validateDatasetId(datasetId: number): number {
  if (!Number.isInteger(datasetId) || datasetId <= 0) {
    notFound();
  }
  return datasetId;
}

async function loadAnonymizationContext(datasetId: number) {
  const [currentUser, dataset] = await Promise.all([
    getMe(),
    getDatasetById(datasetId),
  ]);
  return { currentUser, dataset };
}

function assertOwnership(context: {
  currentUser: Pick<User, 'id'>;
  dataset: GetDatasetResponse | null;
}) {
  if (
    !context.dataset ||
    context.dataset.uploaded_by.id !== context.currentUser.id
  ) {
    notFound();
  }
}

async function fetchAnonymizationAlgorithms() {
  try {
    return await apiServerFetch<AnonymizationAlgorithm[]>(
      '/api/v1/anonymization/algorithms',
      {
        method: 'GET',
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      },
    );
  } catch {
    return [];
  }
}

export default async function AnonymizationPage(props: { params: Params }) {
  const params = await props.params;
  const datasetId = validateDatasetId(Number(params.datasetId));

  let context: {
    currentUser: Pick<User, 'id'>;
    dataset: GetDatasetResponse | null;
  };

  try {
    context = await loadAnonymizationContext(datasetId);
  } catch (error) {
    guardAuthError(error);
  }

  assertOwnership(context);

  const initialAlgorithms = await fetchAnonymizationAlgorithms();

  return (
    <AnonymizationForm
      initialAlgorithms={initialAlgorithms}
      initialDatasetId={params.datasetId}
    />
  );
}
