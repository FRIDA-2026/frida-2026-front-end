import { NextResponse } from "next/server";

export function validateStructureAware(
  params: Record<string, number>
): { isValid: boolean; response?: ReturnType<typeof NextResponse.json> } {
  const p = params.p;
  const q = params.q;

  if (typeof p !== "number" || typeof q !== "number") {
    return {
      isValid: false,
      response: NextResponse.json({ message: "p and q are required." }, { status: 400 }),
    };
  }

  if (!Number.isInteger(p) || p < 0) {
    return {
      isValid: false,
      response: NextResponse.json(
        { message: "p must be a non-negative integer." },
        { status: 400 }
      ),
    };
  }

  if (!Number.isInteger(q) || q < 0) {
    return {
      isValid: false,
      response: NextResponse.json(
        { message: "q must be a non-negative integer." },
        { status: 400 }
      ),
    };
  }

  return { isValid: true };
}
