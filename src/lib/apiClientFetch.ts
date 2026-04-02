export type ApiClientFetchOptions = RequestInit & {
  skipContentType?: boolean;
};

export class ApiClientError extends Error {
  kind: "http" | "network";
  status?: number;
  data?: unknown;

  constructor(args: {
    message: string;
    kind: "http" | "network";
    status?: number;
    data?: unknown;
  }) {
    super(args.message);
    this.name = "ApiClientError";
    this.kind = args.kind;
    this.status = args.status;
    this.data = args.data;
  }
}

async function parseBody(res: Response) {
  const ct = res.headers.get("content-type") || "";
  const isJson = ct.includes("application/json");
  if (isJson) return await res.json().catch(() => null);
  return await res.text().catch(() => "");
}

export async function apiClientFetch<T>(
  path: string,
  options: ApiClientFetchOptions = {}
): Promise<T> {
  const headers = new Headers(options.headers);

  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (!options.skipContentType && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let res: Response;
  try {
    // client: path pode ser relativo ("/api/...")
    res = await fetch(path, { ...options, headers });
  } catch {
    throw new ApiClientError({
      kind: "network",
      message: "Failed to connect to server. Try again later.",
    });
  }

  const body = await parseBody(res);

  if (!res.ok) {
    const detail =
      typeof body === "object" && body && "detail" in body ? (body as any).detail : null;

    throw new ApiClientError({
      kind: "http",
      status: res.status,
      data: body,
      message:
        typeof detail === "string" ? detail : `Request failed (${res.status}).`,
    });
  }

  return body as T;
}