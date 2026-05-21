export interface ParsedAnonymizationRequest {
  datasetIdRaw: FormDataEntryValue | null;
  algorithmRaw: FormDataEntryValue | null;
  columnsRaw: FormDataEntryValue | null;
  fileRaw: FormDataEntryValue | null;
  extraParams: Record<string, string>;
}

export function parseAnonymizationRequest(formData: FormData): ParsedAnonymizationRequest {
  const datasetIdRaw = formData.get("dataset_id");
  const algorithmRaw = formData.get("algorithm");
  const columnsRaw = formData.get("columns");
  const fileRaw = formData.get("csv_file");

  const extraParams: Record<string, string> = {};

  for (const [key, value] of formData.entries()) {
    if (["dataset_id", "algorithm", "columns", "csv_file"].includes(key)) {
      continue;
    }

    if (typeof value === "string" && value.trim()) {
      extraParams[key] = value;
    }
  }

  return {
    datasetIdRaw,
    algorithmRaw,
    columnsRaw,
    fileRaw,
    extraParams,
  };
}
