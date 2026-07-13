import { z } from 'zod';

export const exampleFormSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  bio: z.string().optional(),
  role: z.string().min(1, 'Select a role'),
  newsletter: z.preprocess(
    (v) => v === 'on' || v === true,
    z.boolean().optional(),
  ),
  theme: z.enum(['light', 'dark', 'system'], {
    message: 'Select a theme',
  }),
});

export type ExampleFormData = z.infer<typeof exampleFormSchema>;
