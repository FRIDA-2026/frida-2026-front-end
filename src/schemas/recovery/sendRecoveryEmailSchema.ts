import z from 'zod';

export const sendRecoveryEmailSchema = z.object({
  email: z
    .email('Please enter a valid email address')
    .min(2, 'Email is required'),
});
