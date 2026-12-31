import { z } from "zod";

export const categoryUpsertSchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(150),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only")
    .optional(),
  description: z.string().trim().max(1000).nullable().optional(),
});

export const categoryIdParamSchema = z.object({
  id: z.string().uuid("Invalid category UUID"),
});

export const categorySlugParamSchema = z.object({
  slug: z.string().trim().min(1).max(160),
});

export type CategoryUpsertInput = z.infer<typeof categoryUpsertSchema>;
