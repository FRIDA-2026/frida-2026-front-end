'use server';

import { ColumnDescription } from '@/models/anonymization/ColumnDescription';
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
  columns: ColumnDescription[],
): Promise<handleGetSuggestedColumnsState> {
  try {
    const suggestedColumns = await getSuggestedColumnsRequest(
      datasetId,
      columns,
    );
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
