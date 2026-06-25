import z from "zod";

export const passwordResetSchema = z.object({
  email: z.
    email("Invalid email address").min(2, "Type in your email address"),
})