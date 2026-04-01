import { authState } from "@/models/auth/authState";
import { resendVerificationEmail } from "@/services/auth/resendVerificationEmail";

export default async function handleResendVerificationEmail(email: string, prevState: authState | null, formData:FormData): Promise<authState>{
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