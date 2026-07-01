import { z } from "zod";

export const proportionalSchema = z.object({
  alpha: z
    .number({
      error: "alpha is required.",
    })
    .gt(0, "alpha must be greater than 0 and less than 1.")
    .lt(1, "alpha must be greater than 0 and less than 1."),
});