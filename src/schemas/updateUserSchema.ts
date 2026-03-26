import { z } from "zod";

export const updateUserSchema = z.object({
  first_name: z.string().min(2, "First name must have at least 2 characters").max(50, "First name must not exceed 50 characters"),
  middle_name: z.string().max(50, "Middle name must not exceed 50 characters").nullish(),
  last_name: z.string().min(2, "Last name must have at least 2 characters").max(50, "Last name must not exceed 50 characters"),
})