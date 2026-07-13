'use server';

import { z } from 'zod';
import { AuthState } from '@/models/states/AuthState';
import { resetPasswordSchema } from '@/schemas/recovery/resetPasswordSchema';
import { passwordResetRequest } from '@/services/password-recovery/passwordResetRequest';

export default async function handleResetPassword(
  prevState: AuthState | null,
  formData: FormData,
): Promise<AuthState> {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = resetPasswordSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return {
      type: 'fail',
      error: 'Please check the highlighted fields.',
      details: z.treeifyError(validatedFields.error).properties,
    };
  }

  const { token, new_password, new_password_confirmation } =
    validatedFields.data;

  try {
    await passwordResetRequest(token, new_password, new_password_confirmation);
  } catch (e) {
    const error =
      e instanceof Error
        ? e.message
        : 'An unexpected error occurred. Please try again.';
    return {
      type: 'fail',
      error: error,
    };
  }

  return {
    type: 'success',
  };
}
