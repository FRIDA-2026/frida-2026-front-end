import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email("Email inválido").min(1, "Um email é necessário"),
  password: z.string().min(1, "Digite sua senha")
})