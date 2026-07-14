'use server';

import { UpdateUserState } from '@/models/update/UpdateUserState';
import { updateUserSchema } from '@/schemas/auth/updateUserSchema';
import { updateUserRequest } from '@/services/user/updateUserService';
import { z } from 'zod';

export default async function handleUpdate(
  id: number,
  prevState: UpdateUserState | null,
  formData: FormData,
): Promise<UpdateUserState> {
  const rawData = Object.fromEntries(formData.entries());
  const validatedUpdateFields = updateUserSchema.safeParse(rawData);

  if (!validatedUpdateFields.success) {
    return {
      type: 'fail',
      error: 'Please check the highlighted fields.',
      details: z.treeifyError(validatedUpdateFields.error).properties,
    };
  }

  const {
    first_name,
    middle_name: middle_name_raw,
    last_name,
  } = validatedUpdateFields.data;

  const middle_name = middle_name_raw === '' ? null : middle_name_raw;

  try {
    await updateUserRequest({ first_name, middle_name, last_name }, id);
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
