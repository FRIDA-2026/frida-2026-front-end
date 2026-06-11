import { AuthState } from "@/models/states/AuthState";
import { changePasswordSchema } from "@/schemas/auth/changePasswordSchema";
import z from "zod";

export default async function handleChangePassword(prevState: AuthState | null, formData: FormData): Promise<AuthState> {

  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = changePasswordSchema.safeParse(rawData);
  
  if (!validatedFields.success) {
    return {
      type: "fail",
      error: "Invalid data. Verify highlighted fields",
      details: z.treeifyError(validatedFields.error).properties,
    };
  }

  const { old_password, new_password, new_password_confirmation } = validatedFields.data
  
  return {
    type: "success"
  }
}