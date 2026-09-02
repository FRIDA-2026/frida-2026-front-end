import AnonymizationForm from '../../../../components/pages/datasets/anonymize/AnonymizationForm';
import { DatasetStatus } from '@/models/dataset/DatasetStatus';
import { getMe } from '@/services/user/getMe';
import { getDatasetById } from '@/services/dataset/getDatasetById';
import { getDatasetPreview } from '@/services/dataset/getDatasetPreview';
import { notFound } from 'next/navigation';
import { listAnonymizationAlgorithmsRequest } from '@/services/dataset/AlgorithmsService';
import { listProfilesRequest } from '@/services/dataset/ProfilesService';
import { getDatasetFormatsService } from '@/services/dataset/getDatasetFormatsService';
import NotFound from '@/app/not-found';
import type { ReactElement } from 'react';
import type { ColumnStatResponse } from '@/models/dataset/DatasetPreviewResponse';

type Params = Promise<{ datasetId: string }>;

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
      listProfilesRequest().catch(() => ({
        items: [],
        total: 0,
        page: 1,
        page_size: 50,
        total_pages: 0,
      })),
    ]).then(([user, dataset, initialAlgorithms, formats, profilesResponse]) => {
      if (!dataset || dataset.uploaded_by.id !== user.id) return notFound();

      if (initialAlgorithms.length <= 0) return NotFound();

      const initialProfiles = profilesResponse?.items ?? [];

      const loadColumns: Promise<ColumnStatResponse[]> =
        dataset.status === DatasetStatus.uploaded
          ? getDatasetPreview(id)
              .then((preview) => preview.columns)
              .catch(() => [])
          : Promise.resolve([]);

      return loadColumns.then((columns) => (
        <AnonymizationForm
          initialAlgorithms={initialAlgorithms}
          initialProfiles={initialProfiles}
          initialDatasetId={datasetId}
          initialColumns={columns}
          allowedUploadFormats={formats.upload}
          maxFileSizeBytes={formats.max_file_size_bytes}
          originalFormat={dataset.original_format}
          datasetTitle={dataset.title}
          fileName={dataset.file_name}
        />
      ));
    });
  });
}
