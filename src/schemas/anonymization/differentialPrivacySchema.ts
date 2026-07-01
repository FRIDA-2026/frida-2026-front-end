import { z } from "zod";

export const differentialPrivacySchema = z.object({
  epsilon: z
    .number({
      error: "epsilon is required.",
    })
    .positive("epsilon must be greater than 0."),
});