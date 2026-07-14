import { z } from 'zod';

export const registerSchema = z
  .object({
    email: z
      .email('Please enter a valid email address')
      .min(2, 'Email is required'),
    first_name: z
      .string()
      .min(2, 'First name must have at least 2 characters')
      .max(50, 'First name must not exceed 50 characters'),
    middle_name: z
      .string()
      .max(50, 'Middle name must not exceed 50 characters')
      .optional(),
    last_name: z
      .string()
      .min(2, 'Last name must have at least 2 characters')
      .max(50, 'Last name must not exceed 50 characters'),
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters long' })
      .max(128, 'Password must not exceed 128 characters')
      .refine((password) => /[A-Z]/.test(password), {
        message: 'Password must contain at least one uppercase letter',
      })
      .refine((password) => /[0-9]/.test(password), {
        message: 'Password must contain at least one number',
      })
      .refine((password) => /[!@#$%^&*(),.?"{}|<>]/.test(password), {
        message: 'Password must contain at least one special character',
      }),
    password_confirmation: z.string(),
    security_question: z
      .string()
      .min(5, 'Security question must have at least 5 characters')
      .max(255, 'Security question must not exceed 255 characters'),
    security_answer: z
      .string()
      .min(5, 'Security answer must have at least 5 characters')
      .max(128, 'Security answer must not exceed 128 characters'),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Passwords do not match',
    path: ['password_confirmation'],
  });
