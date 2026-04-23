import { z } from "zod";

const ownerSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  orcid_id: z
    .string()
    .regex(/^\d{4}-\d{4}-\d{4}-\d{4}$/, "Invalid ORCID (format: 0000-0001-2345-6789)")
    .optional()
    .or(z.literal("")),
});

export const createDatasetSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(255, "Title must be at most 255 characters"),

  abstract: z
    .string()
    .min(1, "Abstract is required")
    .max(500, "Abstract must be at most 500 characters"),

  description: z
    .string()
    .min(1, "Description is required"),

  keywords: z
    .string()
    .min(1, "Keywords is required")
    .transform((val) => val.split(",").map((k) => k.trim()).filter(Boolean))
    .pipe(z.array(z.string().min(1)).min(3, "Please provide at least 3 keywords")),

  owners: z
    .string()
    .min(1, "Owners is required")
    .transform((val, ctx) => {
      try {
        return JSON.parse(val);
      } catch {
        ctx.addIssue({ code: "custom", message: "Owners must be a valid JSON string" });
        return z.NEVER;
      }
    })
    .pipe(z.array(ownerSchema).min(1, "Please provide at least 1 owner")),

    image_file: z.preprocess(
        (val) => {
            if (val instanceof File && val.size === 0) return undefined;
            if (val === "") return undefined;
            return val;
        },
        z.instanceof(File)
            .refine(
            (f) => ["image/jpeg", "image/jpg", "image/png"].includes(f.type),
            "Invalid format. Use JPG, JPEG or PNG"
            )
            .refine(
            (f) => f.size <= 5 * 1024 * 1024,
            "Image must be at most 5MB"
            )
            .optional()
        ),
});

export type CreateDatasetFormData = z.infer<typeof createDatasetSchema>;