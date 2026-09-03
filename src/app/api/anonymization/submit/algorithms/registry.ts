import { runAnonymizationRequest } from '@/services/dataset/AnonymizationService';

type Handler = {
  name: string;
  run: (
    datasetId: number,
    file: File | undefined,
    selectedColumns: string[],
    params: Record<string, number>,
  ) => Promise<unknown>;
};

const handlers: Record<string, Handler> = {
  proportional: {
    name: 'proportional',
    run: async (datasetId, file, selectedColumns, params) =>
      runAnonymizationRequest(datasetId, {
        file,
        columns: selectedColumns,
        algorithm: 'proportional',
        params: {
          alpha: params.alpha,
        },
      }),
  },

  structure_aware: {
    name: 'structure_aware',
    run: async (datasetId, file, selectedColumns, params) =>
      runAnonymizationRequest(datasetId, {
        file,
        columns: selectedColumns,
        algorithm: 'structure-aware',
        params: {
          p: params.p,
          q: params.q,
        },
      }),
  },

  k_anonymity: {
    name: 'k_anonymity',
    run: async (datasetId, file, selectedColumns, params) =>
      runAnonymizationRequest(datasetId, {
        file,
        columns: selectedColumns,
        algorithm: 'k-anonymity',
        params: {
          k: params.k,
        },
      }),
  },

  differential_privacy: {
    name: 'differential_privacy',
    run: async (datasetId, file, selectedColumns, params) =>
      runAnonymizationRequest(datasetId, {
        file,
        columns: selectedColumns,
        algorithm: 'differential-privacy',
        params: {
          epsilon: params.epsilon,
        },
      }),
  },
};

export function getHandler(algorithm: string): Handler | undefined {
  return handlers[algorithm];
}

export const algorithmNames = Object.keys(handlers);
