import type { AnonymizationConstraints } from '@/models/dataset/AnonymizationConstraints';

export interface AnonymizationAlgorithmParam {
  name: string;
  type: string;
  required: boolean;
  description: string;
  constraints?: AnonymizationConstraints;
}

export interface AnonymizationAlgorithm {
  name: string;
  display_name: string;
  description: string;
  params: AnonymizationAlgorithmParam[];
}
