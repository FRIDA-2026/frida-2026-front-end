import { z } from "zod";

function parseColumns(value: unknown, ctx: z.RefinementCtx) {
  if (typeof value !== "string") {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Columns must be a valid JSON string",
    });
    return z.NEVER;
  }

  try {
    return JSON.parse(value);
  } catch {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Columns must be a valid JSON string",
    });
    return z.NEVER;
  }
}

export const anonymizationSchema = z
  .object({
    dataset_id: z.coerce.number().int().positive("Dataset ID must be a positive integer"),
    algorithm: z.enum(["proportional", "structure_aware"]),
    columns: z
      .string()
      .transform((val, ctx) => parseColumns(val, ctx))
      .pipe(z.array(z.string().min(1)).min(1, "Select at least one column")),
    csv_file: z
      .instanceof(File, { message: "CSV file is required" })
      .refine((file) => file.size > 0, "CSV file is required"),
    alpha: z
      .preprocess((val) => (val === "" || val === undefined ? undefined : Number(val)), z.number().gt(0).lt(1).optional()),
    p: z
      .preprocess((val) => (val === "" || val === undefined ? undefined : Number(val)), z.number().int().min(0).optional()),
    q: z
      .preprocess((val) => (val === "" || val === undefined ? undefined : Number(val)), z.number().int().min(0).optional()),
  })
  .superRefine((data, ctx) => {
    if (data.algorithm === "proportional" && data.alpha === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["alpha"],
        message: "Alpha is required for proportional algorithm",
      });
    }

    if (data.algorithm === "structure_aware") {
      if (data.p === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["p"],
          message: "p is required for structure_aware algorithm",
        });
      }

      if (data.q === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["q"],
          message: "q is required for structure_aware algorithm",
        });
      }
    }
  });

export type AnonymizationFormData = z.infer<typeof anonymizationSchema>;
