import { z } from 'zod';
import { DATASET_FILE_REQUIRED_MESSAGE } from '@/lib/http/messages';

export function parseColumns(value: unknown, ctx: z.RefinementCtx) {
  if (typeof value !== 'string') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Columns format is invalid',
    });
    return z.NEVER;
  }

  try {
    return JSON.parse(value);
  } catch {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Columns format is invalid',
    });
    return z.NEVER;
  }
}

export const anonymizationSchema = z.object({
  dataset_id: z.coerce
    .number()
    .int()
    .positive('Dataset ID must be a positive integer'),
  algorithm: z.string().min(1, 'Algorithm is required'),
  columns: z
    .string()
    .transform((val, ctx) => parseColumns(val, ctx))
    .pipe(z.array(z.string().min(1)).min(1, 'This field is required')),
  csv_file: z
    .instanceof(File, { message: DATASET_FILE_REQUIRED_MESSAGE })
    .refine((file) => file.size > 0, DATASET_FILE_REQUIRED_MESSAGE),
  alpha: z.preprocess(
    (val) => (val === '' || val === undefined ? undefined : Number(val)),
    z.number().optional(),
  ),
  p: z.preprocess(
    (val) => (val === '' || val === undefined ? undefined : Number(val)),
    z.number().optional(),
  ),
  q: z.preprocess(
    (val) => (val === '' || val === undefined ? undefined : Number(val)),
    z.number().optional(),
  ),
});

export type AnonymizationFormData = z.infer<typeof anonymizationSchema>;
