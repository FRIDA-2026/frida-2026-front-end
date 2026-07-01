import { z } from "zod";

export const kAnonymitySchema = z.object({
  k: z
    .number({
      error: "k is required.",
    })
    .int("k must be an integer >= 1.")
    .min(1, "k must be an integer >= 1."),
});