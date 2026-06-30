"use server";

import { z } from "zod";
import { AuthState } from "@/models/states/AuthState";
import { resetPasswordSchema } from "@/schemas/recovery/resetPasswordSchema";

export default async function handleResetPassword(
  prevState: AuthState | null,
  formData: FormData): Promise<AuthState>
{

  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = resetPasswordSchema.safeParse(rawData);
  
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