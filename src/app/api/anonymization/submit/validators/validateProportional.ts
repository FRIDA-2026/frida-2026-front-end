import { NextResponse } from "next/server";

export function validateProportional(
  params: Record<string, number>
): { isValid: boolean; response?: ReturnType<typeof NextResponse.json> } {
  const alpha = params.alpha;

  if (typeof alpha !== "number") {
    return {
      isValid: false,
      response: NextResponse.json({ message: "alpha is required." }, { status: 400 }),
    };
  }

  if (!(alpha > 0 && alpha < 1)) {
    return {
      isValid: false,
      response: NextResponse.json(
        { message: "alpha must be greater than 0 and less than 1." },
        { status: 400 }
      ),
    };
  }

  return { isValid: true };
}
