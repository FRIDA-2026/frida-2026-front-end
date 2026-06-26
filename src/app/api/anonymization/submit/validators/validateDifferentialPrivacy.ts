import { NextResponse } from "next/server";

export function validateDifferentialPrivacy(
  params: Record<string, number>
): { isValid: boolean; response?: ReturnType<typeof NextResponse.json> } {
  const epsilon = params.epsilon;

  if (typeof epsilon !== "number") {
    return {
      isValid: false,
      response: NextResponse.json(
        { message: "epsilon is required." },
        { status: 400 }
      ),
    };
  }

  if (epsilon <= 0) {
    return {
      isValid: false,
      response: NextResponse.json(
        { message: "epsilon must be greater than 0." },
        { status: 400 }
      ),
    };
  }

  return { isValid: true };
}