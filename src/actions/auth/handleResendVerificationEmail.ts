"use server";

import { AuthState } from "@/models/states/AuthState";
import { resendVerificationEmail } from "@/services/auth/resendVerificationEmail";

export default async function handleResendVerificationEmail(
  email: string,
  _prevState: AuthState | null,
  _formData: FormData
): Promise<AuthState> {
  try {
    await resendVerificationEmail(email);
    return { type: "success" };
  } catch (e) {
    return {
      type: "fail",
      error: e instanceof Error ? e.message : "Failed to resend email. Try again later.",
    };
  }
}