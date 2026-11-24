'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { handleGetSuggestedColumns } from '@/actions/datasets/handleGetSuggestedColumns';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import type { ColumnDescription } from '@/models/anonymization/ColumnDescription';
import type { ColumnSuggestion } from '@/models/anonymization/ColumnSuggestion';

export type ColumnSuggestionsStatus = 'idle' | 'loading' | 'success' | 'error';

export interface DatasetColumnSuggestions {
  suggestions: ColumnSuggestion[];
  status: ColumnSuggestionsStatus;
  request: (columnDescriptions: ColumnDescription[]) => Promise<void>;
  reset: () => void;
}

interface SuggestionsState {
  datasetId: string;
  suggestions: ColumnSuggestion[];
  status: ColumnSuggestionsStatus;
}

export function useDatasetColumnSuggestions(
  datasetId: string,
): DatasetColumnSuggestions {
  const [state, setState] = useState<SuggestionsState>({
    datasetId,
    suggestions: [],
    status: 'idle',
  });
  const requestIdRef = useRef(0);
  const toast = useToast();

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
    };
  }, [datasetId]);

  const reset = useCallback(() => {
    requestIdRef.current += 1;
    setState({ datasetId, suggestions: [], status: 'idle' });
  }, [datasetId]);

  const request = useCallback(
    async (columnDescriptions: ColumnDescription[]) => {
      const requestId = ++requestIdRef.current;
      setState((prev) => ({
        datasetId,
        suggestions: prev.datasetId === datasetId ? prev.suggestions : [],
        status: 'loading',
      }));

      try {
        const result = await handleGetSuggestedColumns(
          datasetId,
          columnDescriptions,
        );
        if (requestIdRef.current !== requestId) return;

        if (result.type === 'success') {
          setState({
            datasetId,
            suggestions: result.content,
            status: 'success',
          });
        } else {
          setState((prev) => ({
            datasetId,
            suggestions: prev.datasetId === datasetId ? prev.suggestions : [],
            status: 'error',
          }));
          toast.error(result.error);
        }
      } catch (error) {
        if (requestIdRef.current !== requestId) return;

        setState((prev) => ({
          datasetId,
          suggestions: prev.datasetId === datasetId ? prev.suggestions : [],
          status: 'error',
        }));
        toast.error(
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred. Please try again.',
        );
      }
    },
    [datasetId, toast],
  );

  const isCurrentDataset = state.datasetId === datasetId;

  return {
    suggestions: isCurrentDataset ? state.suggestions : [],
    status: isCurrentDataset ? state.status : 'idle',
    request,
    reset,
  };
}
