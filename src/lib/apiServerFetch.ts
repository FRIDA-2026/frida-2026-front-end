import "server-only";
import { getAccessToken } from "@/lib/auth/getToken";

export type ApiServerFetchOptions = RequestInit & {
  skipAuth?: boolean;
  token?: string;
  skipContentType?: boolean;
};

export class ApiServerError extends Error {
  kind: "http" | "network" | "auth";
  status?: number;
  data?: unknown;

  constructor(args: {
    message: string;
    kind: "http" | "network" | "auth";
    status?: number;
    data?: unknown;
  }) {
    super(args.message);
    this.name = "ApiServerError";
    this.kind = args.kind;
    this.status = args.status;
    this.data = args.data;
  }
}

const NO_CONTENT_STATUS = new Set([204, 205, 304]);

function getBaseUrl(): string {
  const baseURL = process.env.BACKEND_URL;
  if (!baseURL) {
    throw new Error("API URL not configured (BACKEND_URL missing).");
  }
  return baseURL;
}

function buildUrl(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;

  const baseURL = getBaseUrl();

  if (!path.startsWith("/")) return `${baseURL}/${path}`;
  return `${baseURL}${path}`;
}

async function parseBody(res: Response) {
  if (NO_CONTENT_STATUS.has(res.status)) return null;

  const ct = res.headers.get("content-type") || "";
  const isJson = ct.includes("application/json");

  if (isJson) {
    try {
      return await res.json();
    } catch {
      // Resposta HTTP inválida (backend retornou JSON malformado)
      throw new ApiServerError({
        kind: "http",
        status: res.status,
        message: `Invalid JSON response (status ${res.status}).`,
      });
    }
  }

  return await res.text().catch(() => "");
}

export async function apiServerFetch<T>(
  path: string,
  options: ApiServerFetchOptions = {}
): Promise<T> {
  const url = buildUrl(path);

  const headers = new Headers(options.headers);

  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (!options.skipContentType && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!options.skipAuth) {
    const token = options.token ?? (await getAccessToken());

    if (!token) {
      throw new ApiServerError({
        kind: "auth",
        message: "Not logged in",
      });
    }

    headers.set("Authorization", `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers,
      cache: options.cache ?? "no-store",
    });
  } catch {
    throw new ApiServerError({
      kind: "network",
      message: "Failed to connect to server. Try again later.",
    });
  }

  const body = await parseBody(res);

  if (!res.ok) {
    const detail =
      typeof body === "object" && body !== null && "detail" in body
        ? (body as any).detail
        : null;

    throw new ApiServerError({
      kind: "http",
      status: res.status,
      data: body,
      message: typeof detail === "string" ? detail : `Request failed (${res.status}).`,
    });
  }

  return body as T;
}