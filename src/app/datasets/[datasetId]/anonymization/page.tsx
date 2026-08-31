import AnonymizationForm from '../../../../components/pages/datasets/anonymize/AnonymizationForm';
import { DatasetStatus } from '@/models/dataset/DatasetStatus';
import { getMe } from '@/services/user/getMe';
import { getDatasetById } from '@/services/dataset/getDatasetById';
import { getDatasetPreview } from '@/services/dataset/getDatasetPreview';
import { notFound } from 'next/navigation';
import { listAnonymizationAlgorithmsRequest } from '@/services/dataset/AlgorithmsService';
import { getDatasetFormatsService } from '@/services/dataset/getDatasetFormatsService';
import NotFound from '@/app/not-found';
import type { ReactElement } from 'react';
import { ColumnStatResponse } from '@/models/dataset/DatasetPreviewResponse';

type Params = Promise<{ datasetId: string }>;

export default async function AnonymizationPage(props: {
  params: Params;
}): Promise<ReactElement> {
  const { datasetId } = await props.params;
  const id = Number(datasetId);

  if (!Number.isInteger(id) || id <= 0) return notFound();

  const [user, dataset, initialAlgorithms, formats] = await Promise.all([
    getMe(),
    getDatasetById(id),
    listAnonymizationAlgorithmsRequest(),
    getDatasetFormatsService(),
  ]);

  if (!dataset || dataset.uploaded_by.id !== user.id) return notFound();
  if (initialAlgorithms.length <= 0) return NotFound();

  let initialColumns: ColumnStatResponse[] = [];
  if (dataset.status === DatasetStatus.uploaded) {
    try {
      const preview = await getDatasetPreview(id);
      initialColumns = preview.columns;
    } catch {
      initialColumns = [];
    }
  }

  return (
    <AnonymizationForm
      initialAlgorithms={initialAlgorithms}
      initialDatasetId={datasetId}
      initialColumns={initialColumns}
      allowedUploadFormats={formats.upload}
      maxFileSizeBytes={formats.max_file_size_bytes}
    />
  );
}
