'use server';

import { AuthState } from '@/models/states/AuthState';
import { changePasswordSchema } from '@/schemas/auth/changePasswordSchema';
import { changePasswordRequest } from '@/services/auth/changePasswordService';
import z from 'zod';

export default async function handleChangePassword(
  prevState: AuthState | null,
  formData: FormData,
): Promise<AuthState> {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = changePasswordSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return {
      type: 'fail',
      error: 'Please check the highlighted fields.',
      details: z.treeifyError(validatedFields.error).properties,
    };
  }

  const { old_password, new_password, new_password_confirmation } =
    validatedFields.data;

  try {
    await changePasswordRequest({
      old_password,
      new_password,
      new_password_confirmation,
    });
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
