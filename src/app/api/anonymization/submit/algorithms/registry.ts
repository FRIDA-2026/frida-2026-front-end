import { validateProportional } from "../validators/validateProportional";
import { validateStructureAware } from "../validators/validateStructureAware";
import { validateKAnonymity } from "../validators/validateKAnonymity";
import {
  runProportionalAnonymizationRequest,
  runStructureAwareAnonymizationRequest,
  runKAnonymityRequest,
} from "@/services/dataset/AnonymizationService";

type Handler = {
  name: string;
  validateLocal: (params: Record<string, number>) => { isValid: boolean; response?: any };
  run: (datasetId: number, file: File, selectedColumns: string[], params: Record<string, number>) => Promise<any>;
};

const handlers: Record<string, Handler> = {
  proportional: {
    name: "proportional",
    validateLocal: validateProportional,
    run: async (datasetId: number, file: File, selectedColumns: string[], params: Record<string, number>) =>
      await runProportionalAnonymizationRequest(datasetId, {
        file,
        columns: selectedColumns,
        alpha: params.alpha,
      }),
  },
  structure_aware: {
    name: "structure_aware",
    validateLocal: validateStructureAware,
    run: async (datasetId: number, file: File, selectedColumns: string[], params: Record<string, number>) =>
      await runStructureAwareAnonymizationRequest(datasetId, {
        file,
        columns: selectedColumns,
        p: params.p,
        q: params.q,
      }),
  },
  k_anonymity: {
    name: "k_anonymity",
    validateLocal: validateKAnonymity,
    run: async (datasetId: number, file: File, selectedColumns: string[], params: Record<string, number>) =>
      await runKAnonymityRequest(datasetId, {
        file,
        columns: selectedColumns,
        k: params.k,
      }),
  },
};

export function getHandler(algorithm: string): Handler | undefined {
  return handlers[algorithm];
}

export const algorithmNames = Object.keys(handlers);
