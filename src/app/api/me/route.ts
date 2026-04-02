import "server-only";

import { NextResponse } from "next/server";
import { apiServerFetch, ApiServerError } from "@/lib/apiServerFetch";

export async function GET() {
  try {
    const data = await apiServerFetch<any>("/api/v1/users/me", {
      method: "GET",
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });

    const safeUser = {
      id: data.id,
      first_name: data.first_name,
      email: data.email,
    };

    return NextResponse.json(safeUser);
  } catch (e) {
    if (e instanceof ApiServerError) {
      if (e.kind === "auth") {
        return NextResponse.json(null, { status: 401 });
      }
      if (e.kind === "http") {
        return NextResponse.json(null, { status: e.status ?? 500 });
      }
      if (e.kind === "network") {
        return NextResponse.json(null, { status: 503 });
      }
    }
    return NextResponse.json(null, { status: 500 });
  }
}