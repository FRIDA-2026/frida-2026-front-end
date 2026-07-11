import z from "zod";

export const resetPasswordSchema = z.object({
  token: z.string(),
  new_password: z.string().min(8, { message: "Password must be at least 8 characters long" }).max(128, "Password must not exceed 128 characters")
    .refine((password) => /[A-Z]/.test(password), { message: "Password must contain at least one uppercase letter" })
    .refine((password) => /[0-9]/.test(password), { message: "Password must contain at least one number" })
    .refine((password) => /[!@#$%^&*(),.?"{}|<>]/.test(password), { message: "Password must contain at least one special character" }),
  new_password_confirmation: z.string(),
}).refine((data) => data.new_password === data.new_password_confirmation, {
    message: "Passwords do not match",
    path: ["new_password_confirmation"]
})