import { z } from 'zod';

const perPageSchema = z
  .enum(['6', '12', '18', '24', '30'])
  .transform(Number)
  .default(6);

const pageSchema = z
  .string()
  .regex(/^[1-9]\d*$/, 'Page must be a positive integer')
  .transform(Number)
  .refine(Number.isSafeInteger, 'Page number is too large')
  .default(1);

export const certificateFiltersSchema = z
  .object({
    dataset_name: z.string().trim().min(1).max(255).optional(),

    certificate_type: z.enum(['ANONYMIZATION', 'DELETION']).optional(),

    order: z.enum(['asc', 'desc']).default('desc'),

    algorithm: z.string().trim().min(1).max(100).optional(),

    per_page: perPageSchema,

    page: pageSchema,
  })
  .strict();

export type CertificateFilters = z.infer<typeof certificateFiltersSchema>;
