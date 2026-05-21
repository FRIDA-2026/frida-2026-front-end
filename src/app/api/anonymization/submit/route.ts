import { NextResponse } from "next/server";
import { ApiServerError } from "@/lib/apiServerFetch";
import { parseAnonymizationRequest } from "./utils/parseAnonymizationRequest";
import { validatePayload } from "./validators/validatePayload";
import { parseParams } from "./helpers/parseParams";
import { getHandler } from "./algorithms/registry";
import { validateAnonymizationConfigRequest } from "@/services/dataset/AnonymizationService";
import { getMe } from "@/services/user/getMe";
import { getDatasetById } from "@/services/dataset/getDatasetById";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const parsed = parseAnonymizationRequest(formData);

    // Validate base payload
    const payloadValidation = validatePayload(
      parsed.datasetIdRaw,
      parsed.algorithmRaw,
      parsed.columnsRaw,
      parsed.fileRaw
    );

    if (!payloadValidation.isValid) {
      return payloadValidation.response!;
    }

    const { datasetId, selectedColumns } = payloadValidation.parsedData!;
    const algorithmRaw = parsed.algorithmRaw as string;
    const fileRaw = parsed.fileRaw as File;

    const [currentUser, dataset] = await Promise.all([getMe(), getDatasetById(datasetId)]);

    if (!dataset) {
      return NextResponse.json({ error: "Dataset not found." }, { status: 404 });
    }

    if (dataset.uploaded_by.id !== currentUser.id) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    // Parse extra params
    const paramsResult = parseParams(parsed.extraParams);
    if (!paramsResult.isValid) {
      return paramsResult.response!;
    }

    const params = paramsResult.params!;

    // Validate config on backend
    const validationResponse = await validateAnonymizationConfigRequest({
      columns: selectedColumns,
      algorithm: algorithmRaw,
      params,
    });

    // Lookup algorithm handler
    const handler = getHandler(algorithmRaw);

    if (!handler) {
      return NextResponse.json({ message: "Unknown algorithm." }, { status: 400 });
    }

    // Validate algorithm-specific params (local quick checks)
    const localValidation = handler.validateLocal(params);
    if (!localValidation.isValid) {
      return localValidation.response!;
    }

    // Run algorithm via handler (delegates to service)
    const result = await handler.run(datasetId, fileRaw, selectedColumns, params);

    return NextResponse.json({ ok: true, validationResponse, result });
  } catch (error) {
    if (error instanceof ApiServerError) {
      if (error.kind === "auth") {
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        );
      }

      if (error.kind === "http") {
        return NextResponse.json(
          { error: "Request failed" },
          { status: error.status ?? 500 }
        );
      }

      if (error.kind === "network") {
        return NextResponse.json(
          { error: "Service unavailable" },
          { status: 503 }
        );
      }
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid columns payload." }, { status: 400 });
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error." },
      { status: 500 }
    );
  }
}
