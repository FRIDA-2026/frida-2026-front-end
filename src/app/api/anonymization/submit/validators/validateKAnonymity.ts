import { NextResponse } from "next/server";

export function validateKAnonymity(
  params: Record<string, number>
): { isValid: boolean; response?: ReturnType<typeof NextResponse.json> } {
  const k = params.k;

  if (typeof k !== "number") {
    return {
      isValid: false,
      response: NextResponse.json({ message: "k is required." }, { status: 400 }),
    };
  }

  if (!Number.isInteger(k) || k < 1) {
    return {
      isValid: false,
      response: NextResponse.json({ message: "k must be an integer >= 1." }, { status: 400 }),
    };
  }

  return { isValid: true };
}
