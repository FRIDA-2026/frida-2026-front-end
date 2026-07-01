import { ApiServerError } from "@/lib/apiServerFetch";

export function resolveAnonymizationError(
  e: unknown,
  fallbackMessage: string
): never {
  if (e instanceof ApiServerError) {
    if (e.kind === "auth") throw new Error("Not logged in");

    if (e.kind === "network") {
      throw new Error("Failed to connect to server. Try again later.");
    }

    if (e.kind === "http") {
      throw new Error(e.message || fallbackMessage);
    }
  }

  throw new Error(fallbackMessage);
}