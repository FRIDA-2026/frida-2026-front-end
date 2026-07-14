export interface AnonymizationAlgorithmParam {
  name: string;
  type: string;
  required: boolean;
  description: string;
  constraints?: Record<string, number>;
}

export interface AnonymizationAlgorithm {
  name: string;
  display_name: string;
  description: string;
  params: AnonymizationAlgorithmParam[];
}
