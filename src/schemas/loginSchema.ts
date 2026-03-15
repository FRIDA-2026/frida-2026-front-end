import { z } from "zod"

export const loginSchema = z.object({
  email: z.email("Invalid email address").min(1, "Type in your email address"),
  password: z.string().min(1, "Type in your password")
})