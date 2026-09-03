export interface AnonymizationPayload {
  file?: File;
  columns: string[];
  algorithm: string;
  params: Record<string, string | number>;
}
