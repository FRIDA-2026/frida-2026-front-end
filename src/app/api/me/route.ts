import "server-only";

import { NextResponse } from "next/server";
import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";
import { z } from "zod";

const meResponseSchema = z.object({
  id: z.number(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.email(),
});

export async function GET() {
  try {
    const data = await apiServerFetch<unknown>("/api/v1/users/me", {
      method: "GET",
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    
    const parsed = meResponseSchema.safeParse(data);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid backend response" },
        { status: 502 }
      );
    }

    const safeUser = {
      id: parsed.data.id,
      first_name: parsed.data.first_name,
      last_name: parsed.data.last_name,
      email: parsed.data.email,
    };

    return NextResponse.json(safeUser);

  } catch (e) {
    if (e instanceof ApiServerError) {
      if (e.kind === "auth") {
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        );
      }

      if (e.kind === "http") {
        return NextResponse.json(
          { error: "Request failed" },
          { status: e.status ?? 500 }
        );
      }

      if (e.kind === "network") {
        return NextResponse.json(
          { error: "Service unavailable" },
          { status: 503 }
        );
      }
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}