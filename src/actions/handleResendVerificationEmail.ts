"use server";

import { AuthState } from "@/models/auth/AuthState";
import { resendVerificationEmail } from "@/services/auth/resendVerificationEmail";

export default async function handleResendVerificationEmail(email: string, prevState: AuthState | null, formData:FormData): Promise<AuthState>{
  try {
    await resendVerificationEmail(email);
  } catch {
    return {
      type: "fail",
      error: "Failed to resend email. Try again later.",
    }
  }
  return {
    type: "success"
  }
}