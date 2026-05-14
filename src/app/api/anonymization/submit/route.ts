import { NextResponse } from "next/server";
import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const datasetIdRaw = formData.get("dataset_id");
    const algorithmRaw = formData.get("algorithm");
    const columnsRaw = formData.get("columns");
    const fileRaw = formData.get("csv_file");

    if (typeof datasetIdRaw !== "string" || !datasetIdRaw.trim()) {
      return NextResponse.json({ message: "Dataset ID is required." }, { status: 400 });
    }

    if (typeof algorithmRaw !== "string" || !algorithmRaw.trim()) {
      return NextResponse.json({ message: "Algorithm is required." }, { status: 400 });
    }

    if (typeof columnsRaw !== "string" || !columnsRaw.trim()) {
      return NextResponse.json({ message: "Columns are required." }, { status: 400 });
    }

    if (!(fileRaw instanceof File) || fileRaw.size === 0) {
      return NextResponse.json({ message: "CSV file is required." }, { status: 400 });
    }

    const selectedColumns = JSON.parse(columnsRaw) as string[];
    const datasetId = Number(datasetIdRaw);

    if (!Number.isInteger(datasetId) || datasetId <= 0) {
      return NextResponse.json({ message: "Dataset ID must be a positive integer." }, { status: 400 });
    }

    const params: Record<string, number> = {};

    for (const [key, value] of formData.entries()) {
      if (["dataset_id", "algorithm", "columns", "csv_file"].includes(key)) {
        continue;
      }

      if (typeof value === "string" && value.trim()) {
        const numericValue = Number(value);
        if (!Number.isFinite(numericValue)) {
          return NextResponse.json({ message: `Invalid value for parameter ${key}.` }, { status: 400 });
        }
        params[key] = numericValue;
      }
    }

    const validationResponse = await apiServerFetch("/api/v1/anonymization/anon/config", {
      method: "POST",
      body: JSON.stringify({
        columns: selectedColumns,
        algorithm: algorithmRaw,
        params,
      }),
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    const targetPath =
      algorithmRaw === "proportional"
        ? `/api/v1/anonymization/${datasetId}/proportional`
        : `/api/v1/anonymization/${datasetId}/structure-aware`;

    const backendFormData = new FormData();
    backendFormData.append("file", fileRaw);
    selectedColumns.forEach((column) => backendFormData.append("columns", column));

    if (algorithmRaw === "proportional") {
      const alpha = params.alpha;
      if (typeof alpha !== "number") {
        return NextResponse.json({ message: "alpha is required." }, { status: 400 });
      }

      if (!(alpha > 0 && alpha < 1)) {
        return NextResponse.json(
          { message: "alpha must be greater than 0 and less than 1." },
          { status: 400 }
        );
      }

      backendFormData.append("alpha", String(alpha));
    }

    if (algorithmRaw === "structure_aware") {
      const p = params.p;
      const q = params.q;

      if (typeof p !== "number" || typeof q !== "number") {
        return NextResponse.json({ message: "p and q are required." }, { status: 400 });
      }

      if (!Number.isInteger(p) || p < 0) {
        return NextResponse.json(
          { message: "p must be a non-negative integer." },
          { status: 400 }
        );
      }

      if (!Number.isInteger(q) || q < 0) {
        return NextResponse.json(
          { message: "q must be a non-negative integer." },
          { status: 400 }
        );
      }

      backendFormData.append("p", String(p));
      backendFormData.append("q", String(q));
    }

    const result = await apiServerFetch(targetPath, {
      method: "POST",
      body: backendFormData,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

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
