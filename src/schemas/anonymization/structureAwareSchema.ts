import { z } from "zod";

export const structureAwareSchema = z.object({
  p: z
    .number({
      error: "p is required.",
    })
    .int("p must be a non-negative integer.")
    .min(0, "p must be a non-negative integer."),

  q: z
    .number({
      error: "q is required.",
    })
    .int("q must be a non-negative integer.")
    .min(0, "q must be a non-negative integer."),
});