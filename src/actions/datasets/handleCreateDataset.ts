'use server';

import { CreateDatasetState } from '@/models/states/CreateDatasetState';
import { createDatasetSchema } from '@/schemas/dataset/CreateDatasetSchema';
import { createDatasetRequest } from '@/services/dataset/CreateDatasetService';
import { z } from 'zod';

export default async function handleCreateDataset(
  prevState: CreateDatasetState | null,
  formData: FormData,
): Promise<CreateDatasetState> {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = createDatasetSchema.safeParse(rawData);
  if (!validatedFields.success) {
    return {
      type: 'fail',
      error: 'Please check the highlighted fields.',
      details: z.treeifyError(validatedFields.error).properties,
    };
  }

  const { title, abstract, description, keywords, image_file } =
    validatedFields.data;
  let { owners } = validatedFields.data;

  owners = owners.map(({ orcid_id, ...rest }) => {
    if (!orcid_id) return rest;
    return { orcid_id, ...rest };
  });

  try {
    const createdDataset = await createDatasetRequest({
      title,
      abstract,
      description,
      keywords,
      owners,
      image_file,
    });

    if (createdDataset?.id === undefined || createdDataset?.id === null) {
      return {
        type: 'fail',
        error: 'The dataset was created but no ID was returned.',
      };
    }

    return {
      type: 'success',
      datasetId: String(createdDataset.id),
    };
  } catch (e) {
    const error =
      e instanceof Error
        ? e.message
        : 'An unexpected error occurred. Please try again.';
    return {
      type: 'fail',
      error: error,
    };
  }
}
