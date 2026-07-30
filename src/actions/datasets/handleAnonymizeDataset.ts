'use server';

import { runAnonymizationRequest } from '@/services/dataset/AnonymizationService';

export default async function handleAnonymizeDataset(
  dataset_id: number,
  algorithm: string,
  columns: string[],
  file: File,
  params: Record<string, string>
) {
  try {
    await runAnonymizationRequest(dataset_id, algorithm, file, columns, params)} catch (e) {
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