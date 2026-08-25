import { z } from 'zod';
import { DATASET_FORMATS } from '@/models/api/contracts';

export const DownloadDatasetSchema = z.object({
  dataset_id: z.coerce.number().int().positive(),
  file_format: z.enum(DATASET_FORMATS),
});
