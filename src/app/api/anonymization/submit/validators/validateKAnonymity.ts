import { NextResponse } from "next/server";
import { kAnonymitySchema } from "@/schemas/anonymization/kAnonymitySchema";

export function validateKAnonymity(
  params: Record<string, number>
): { isValid: boolean; response?: ReturnType<typeof NextResponse.json> } {
  const result = kAnonymitySchema.safeParse(params);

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