import z from "zod";

export const sendRecoveryEmailSchema = z.object({
  email: z.
    email("Invalid email address").min(2, "Type in your email address"),
})