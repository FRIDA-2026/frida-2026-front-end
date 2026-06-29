import { NextResponse } from "next/server";
import { differentialPrivacySchema } from "@/schemas/anonymization/differentialPrivacySchema";

export function validateDifferentialPrivacy(
  params: Record<string, number>
): { isValid: boolean; response?: ReturnType<typeof NextResponse.json> } {
  const result = differentialPrivacySchema.safeParse(params);

  if (!result.success) {
    return {
      isValid: false,
      response: NextResponse.json(
        { message: result.error.issues[0].message },
        { status: 400 }
      ),
    };
  }

  return { isValid: true };
}