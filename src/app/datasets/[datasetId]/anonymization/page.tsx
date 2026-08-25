import AnonymizationForm from '../../../../components/pages/datasets/anonymize/AnonymizationForm';
import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
import { DatasetStatus } from '@/models/dataset/DatasetStatus';
import { getMe } from '@/services/user/getMe';
import { getDatasetById } from '@/services/dataset/getDatasetById';
import { getDatasetPreview } from '@/services/dataset/getDatasetPreview';
import { notFound } from 'next/navigation';
import { listAnonymizationAlgorithmsRequest } from '@/services/dataset/AlgorithmsService';
import NotFound from '@/app/not-found';
import type { ReactElement } from 'react';
import { ColumnStatResponse } from '@/models/dataset/DatasetPreviewResponse';

type Params = Promise<{ datasetId: string }>;

function renderForm(
  datasetId: string,
  initialAlgorithms: AnonymizationAlgorithm[],
  initialColumns: ColumnStatResponse[],
): ReactElement {
  return (
    <AnonymizationForm
      initialAlgorithms={initialAlgorithms}
      initialDatasetId={datasetId}
      initialColumns={initialColumns}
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
    ]).then(([user, dataset, initialAlgorithms]) => {
      if (!dataset || dataset.uploaded_by.id !== user.id) return notFound();

      if (initialAlgorithms.length <= 0) return NotFound();

      if (dataset.status === DatasetStatus.uploaded) {
        return getDatasetPreview(id)
          .then((preview) =>
            renderForm(
              datasetId,
              initialAlgorithms,
              preview.columns.map((column) => column),
            ),
          )
          .catch(() => renderForm(datasetId, initialAlgorithms, []));
      }

      return renderForm(datasetId, initialAlgorithms, []);
    });
  });
}
