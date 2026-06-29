import { NextResponse } from "next/server";
import { proportionalSchema } from "@/schemas/anonymization/proportionalSchema";

export function validateProportional(
  params: Record<string, number>
): { isValid: boolean; response?: ReturnType<typeof NextResponse.json> } {
  const result = proportionalSchema.safeParse(params);

  if (!result.success) {
    return {
      isValid: false,
      response: NextResponse.json(
        { message: result.error.issues[0]?.message ?? "Invalid parameters." },
        { status: 400 }
      ),
    };
  }

  return { isValid: true };
}