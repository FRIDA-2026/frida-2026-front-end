import { NextResponse } from "next/server";

export function parseParams(
  extraParams: Record<string, string>
): { isValid: boolean; params?: Record<string, number>; response?: ReturnType<typeof NextResponse.json> } {
  const params: Record<string, number> = {};

  for (const [key, value] of Object.entries(extraParams)) {
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) {
      return {
        isValid: false,
        response: NextResponse.json(
          { message: `Invalid value for parameter ${key}.` },
          { status: 400 }
        ),
      };
    }
    params[key] = numericValue;
  }

  return { isValid: true, params };
}
