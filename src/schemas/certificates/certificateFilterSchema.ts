import { z } from 'zod';

const limitSchema = z
  .enum(['6', '12', '18', '24', '30'])
  .transform(Number)
  .default(6);

const offsetSchema = z
  .string()
  .regex(/^(0|[1-9]\d*)$/, 'Offset must be a non-negative integer')
  .transform(Number)
  .refine(Number.isSafeInteger, 'Offset is too large')
  .default(0);

export const certificateFiltersSchema = z
  .object({
    dataset_name: z.string().trim().min(1).max(255).optional(),

    certificate_type: z.enum(['ANONYMIZATION', 'DELETION']).optional(),

    sort_by: z.enum(['asc', 'desc']).default('desc'),

    algorithm: z.string().trim().min(1).max(100).optional(),

    limit: limitSchema,

    offset: offsetSchema,
  })
  .strict()
  .superRefine((filters, ctx) => {
    if (filters.offset % filters.limit !== 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['offset'],
        message: 'Offset must be a multiple of limit',
      });
    }
  });

export type CertificateFilters = z.infer<typeof certificateFiltersSchema>;
