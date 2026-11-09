'use server';

import { ColumnSuggestion } from '@/models/anonymization/ColumnSuggestion';
import { getSuggestedColumnsRequest } from '@/services/dataset/getSuggestedColumnsService';

interface getSuggestedColumnsSuccess {
  type: 'success';
  content: ColumnSuggestion[];
}

interface getSuggestedColumnsFail {
  type: 'fail';
  error: string;
}

export type handleGetSuggestedColumnsState =
  | getSuggestedColumnsSuccess
  | getSuggestedColumnsFail;

export async function handleGetSuggestedColumns(
  datasetId: string,
): Promise<handleGetSuggestedColumnsState> {
  try {
    const suggestedColumns = await getSuggestedColumnsRequest(datasetId);
    return {
      type: 'success',
      content: suggestedColumns,
    };
  } catch (e) {
    return {
      type: 'fail',
      error:
        e instanceof Error
          ? e.message
          : 'An unexpected error occurred. Please try again.',
    };
  }
}
