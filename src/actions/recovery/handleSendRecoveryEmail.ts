"use server";

import { z } from "zod";
import { AuthState } from "@/models/states/AuthState";
import { passwordResetSchema } from "@/schemas/recovery/passwordResetSchema";

export default async function sendSendRecoveryEmail(
  prevState: AuthState | null,
  formData: FormData): Promise<AuthState>
{

  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = passwordResetSchema.safeParse(rawData);
  
  if (!validatedFields.success) {
    return {
      type: "fail",
      error: "Invalid data. Verify highlighted fields",
      details: z.treeifyError(validatedFields.error).properties,
    };
  }

  /*
  const { email } = validatedFields.data;
  
  try {
    await passwordResetRequest({ email });
  } catch (e) {
    const error = e instanceof Error
      ? e.message
      : "Something went wrong."
    return {
      type: "fail",
      error: error,
    };
  }
  
  */

  return {
    type: "success",
  }
}