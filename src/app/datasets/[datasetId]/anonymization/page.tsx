import AnonymizationForm from '../../../../components/pages/datasets/anonymize/AnonymizationForm';
import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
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

function renderForm(
  datasetId: string,
  initialAlgorithms: AnonymizationAlgorithm[],
  initialColumns: ColumnStatResponse[],
  allowedUploadFormats?: string[],
  maxFileSizeBytes?: number,
): ReactElement {
  return (
    <AnonymizationForm
      initialAlgorithms={initialAlgorithms}
      initialDatasetId={datasetId}
      initialColumns={initialColumns}
      allowedUploadFormats={allowedUploadFormats}
      maxFileSizeBytes={maxFileSizeBytes}
    />
  );
}

export default function AnonymizationPage(props: {
  params: Params;
}): Promise<ReactElement> {
  return props.params.then(({ datasetId }) => {
    const id = Number(datasetId);

    if (!Number.isInteger(id) || id <= 0) return notFound();

    return Promise.all([
      getMe(),
      getDatasetById(id),
      listAnonymizationAlgorithmsRequest(),
      getDatasetFormatsService(),
    ]).then(([user, dataset, initialAlgorithms, formats]) => {
      if (!dataset || dataset.uploaded_by.id !== user.id) return notFound();

      if (initialAlgorithms.length <= 0) return NotFound();

      const renderWithFormats = (cols: ColumnStatResponse[]) =>
        renderForm(
          datasetId,
          initialAlgorithms,
          cols,
          formats.upload,
          formats.max_file_size_bytes,
        );

      if (dataset.status === DatasetStatus.uploaded) {
        return getDatasetPreview(id)
          .then((preview) =>
            renderWithFormats(preview.columns.map((column) => column)),
          )
          .catch(() => renderWithFormats([]));
      }

      return renderWithFormats([]);
    });
  });
}
