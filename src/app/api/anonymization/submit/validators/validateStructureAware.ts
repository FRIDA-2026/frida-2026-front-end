import { NextResponse } from "next/server";
import { structureAwareSchema } from "@/schemas/anonymization/structureAwareSchema";

export function validateStructureAware(
  params: Record<string, number>
): { isValid: boolean; response?: ReturnType<typeof NextResponse.json> } {
  const result = structureAwareSchema.safeParse(params);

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