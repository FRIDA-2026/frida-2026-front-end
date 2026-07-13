'use server';

import { z } from 'zod';
import { AuthState } from '@/models/states/AuthState';
import { sendRecoveryEmailSchema } from '@/schemas/recovery/sendRecoveryEmailSchema';
import { sendRecoveryEmailRequest } from '@/services/password-recovery/sendRecoveryEmailRequest';

export default async function handleSendSendRecoveryEmail(
  prevState: AuthState | null,
  formData: FormData,
): Promise<AuthState> {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = sendRecoveryEmailSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return {
      type: 'fail',
      error: 'Please check the highlighted fields.',
      details: z.treeifyError(validatedFields.error).properties,
    };
  }

  const { email } = validatedFields.data;

  try {
    await sendRecoveryEmailRequest(email);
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
