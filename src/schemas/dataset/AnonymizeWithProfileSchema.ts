import { z } from 'zod';
import { parseColumns } from './AnonymizationSchema';

export const anonymizeWithProfileSchema = z.object({
  dataset_id: z.coerce
    .number()
    .int()
    .positive('Dataset ID must be a positive integer'),
  profile_id: z.coerce
    .number()
    .int()
    .positive('Profile ID must be a positive integer'),
  columns: z
    .string()
    .transform((val, ctx) => parseColumns(val, ctx))
    .pipe(
      z
        .array(z.string().min(1))
        .min(1, 'At least one column must be selected.'),
    ),
});

export type AnonymizeWithProfileFormData = z.infer<
  typeof anonymizeWithProfileSchema
>;
