import { z } from "zod";

export const registerSchema = z.object({
    email: z.email("Invalid email address").min(2, "Type in your email address"),
    firstName: z.string().min(2, "First name must have at least 2 characters").max(50, "First name must not exceed 50 characters"),
    middleName: z.string().max(50, "Middle name must not exceed 50 characters").optional(),
    lastName: z.string().min(2, "Last name must have at least 2 characters").max(50, "Last name must not exceed 50 characters"),
    password: z.string().min(8, {message: "Password must be at least 8 characters long"}).max(128, "Password must not exceed 128 characters")
    .refine((password) => /[A-Z]/.test(password), {message: "Password must contain at least one uppercase letter"})
    .refine((password) => /[0-9]/.test(password), {message: "Password must contain at least one number"})
    .refine((password) => /[!@#$%^&*]/.test(password), {message: "Password must contain at least one special character"}),
    confirmPassword: z.string(),
    securityQuestion: z.string().min(5, "Security question must have at least 5 characters").max(255, "Security question must not exceed 255 characters"),
    securityAnswer: z.string().min(5, "Security answer must have at least 5 characters").max(128, "Security answer must not exceed 128 characters"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
})