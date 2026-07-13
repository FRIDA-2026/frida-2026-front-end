'use server';

import { exampleFormSchema } from './schema';

export async function handleExampleForm(
  _prevState: Record<string, unknown> | null,
  formData: FormData,
): Promise<Record<string, unknown>> {
  await new Promise((resolve) => setTimeout(resolve, 800));

  const raw = Object.fromEntries(formData.entries());
  const validated = exampleFormSchema.safeParse(raw);

  if (!validated.success) {
    const details =
      (
        validated.error as unknown as {
          treeifyError?: () => {
            properties: Record<string, { errors: string[] }>;
          };
        }
      ).treeifyError?.().properties ?? {};

    return {
      type: 'fail',
      error: 'Invalid data. Check the highlighted fields.',
      details,
    };
  }

  return { type: 'success', message: 'Form submitted successfully!' };
}
