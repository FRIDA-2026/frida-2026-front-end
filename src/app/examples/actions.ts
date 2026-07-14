'use server';

import { z } from 'zod';
import { exampleFormSchema } from './schema';

export async function handleExampleForm(
  _prevState: Record<string, unknown> | null,
  formData: FormData,
): Promise<Record<string, unknown>> {
  await new Promise((resolve) => setTimeout(resolve, 800));

  const raw = Object.fromEntries(formData.entries());
  const validated = exampleFormSchema.safeParse(raw);

  if (!validated.success) {
    return {
      type: 'fail',
      error: 'Please check the highlighted fields.',
      details: z.treeifyError(validated.error).properties,
    };
  }

  return { type: 'success', message: 'Form submitted successfully!' };
}
