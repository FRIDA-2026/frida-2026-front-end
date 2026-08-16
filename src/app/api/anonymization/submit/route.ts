import { NextResponse } from 'next/server';
import { apiErrorResponse } from '@/lib/http/apiErrorResponse';
import {
  DATASET_FILE_REQUIRED_MESSAGE,
  DATASET_NOT_FOUND_MESSAGE,
  FORBIDDEN_MESSAGE,
  INVALID_COLUMNS_PAYLOAD_MESSAGE,
  UNKNOWN_ALGORITHM_MESSAGE,
} from '@/lib/http/messages';
import { getHandler } from './algorithms/registry';
import { parseParams } from './helpers/parseParams';
import { parseAnonymizationRequest } from './utils/parseAnonymizationRequest';
import { validatePayload } from './validators/validatePayload';

import { getDatasetById } from '@/services/dataset/getDatasetById';
import { getMe } from '@/services/user/getMe';
import { DatasetStatus } from '@/models/dataset/DatasetStatus';
import type { GetDatasetResponse } from '@/models/dataset/GetDatasetResponse';

function requestGuardError(
  dataset: GetDatasetResponse | null,
  currentUser: { id: number },
  fileRaw: File | undefined,
): NextResponse | null {
  if (!dataset) {
    return NextResponse.json(
      { error: DATASET_NOT_FOUND_MESSAGE },
      { status: 404 },
    );
  }

  if (dataset.uploaded_by.id !== currentUser.id) {
    return NextResponse.json({ error: FORBIDDEN_MESSAGE }, { status: 403 });
  }

  // A dataset that was already uploaded (UPLOADED status) needs no file:
  // the backend anonymizes the stored canonical Parquet.
  if (!fileRaw && dataset.status !== DatasetStatus.uploaded) {
    return NextResponse.json(
      { message: DATASET_FILE_REQUIRED_MESSAGE },
      { status: 400 },
    );
  }

  return null;
}

async function executeAnonymization(formData: FormData): Promise<NextResponse> {
  const parsed = parseAnonymizationRequest(formData);

  // Validate base payload
  const payloadValidation = validatePayload(
    parsed.datasetIdRaw,
    parsed.algorithmRaw,
    parsed.columnsRaw,
  );

  if (!payloadValidation.isValid) {
    return payloadValidation.response!;
  }

  const { datasetId, selectedColumns } = payloadValidation.parsedData!;
  const algorithmRaw = parsed.algorithmRaw as string;
  const fileRaw = parsed.fileRaw as File | undefined;

  const [currentUser, dataset] = await Promise.all([
    getMe(),
    getDatasetById(datasetId),
  ]);

  const blocked = requestGuardError(dataset, currentUser, fileRaw);
  if (blocked) {
    return blocked;
  }

  // Parse extra params
  const paramsResult = parseParams(parsed.extraParams);
  if (!paramsResult.isValid) {
    return paramsResult.response!;
  }

  const params = paramsResult.params!;

  // Lookup algorithm handler
  const handler = getHandler(algorithmRaw);

  if (!handler) {
    return NextResponse.json(
      { message: UNKNOWN_ALGORITHM_MESSAGE },
      { status: 400 },
    );
  }

  // Run algorithm via handler (delegates to service)
  // Backend Pydantic validates algorithm params — no need for
  // duplicate Zod schemas. Client-side validation uses metadata
  // from /api/v1/anonymization/algorithms.
  const result = (await handler.run(
    datasetId,
    fileRaw,
    selectedColumns,
    params,
  )) as { task_id?: string; [key: string]: unknown };

  return NextResponse.json({ ok: true, task_id: result?.task_id, result });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    return await executeAnonymization(formData);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: INVALID_COLUMNS_PAYLOAD_MESSAGE },
        { status: 400 },
      );
    }

    return apiErrorResponse(error);
  }
}
