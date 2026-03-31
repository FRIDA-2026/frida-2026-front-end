import { z } from "zod";

export const updateUserSchema = z.object({
  first_name: z
    .string()
    .trim()
    .min(2, "First name must have at least 2 characters")
    .max(50, "First name must not exceed 50 characters"),
  middle_name: z
    .string()
    .trim()
    .min(2, "Middle name must have at least 2 characters")
    .max(50, "Middle name must not exceed 50 characters")
    .transform(v => v === "" ? "" : v)
    .nullish()
    .or(z.literal("")),
  last_name: z
    .string()
    .trim()
    .min(2, "Last name must have at least 2 characters")
    .max(50, "Last name must not exceed 50 characters"),
})