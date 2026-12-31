import { z } from "zod";
import { stripHtmlToText } from "../../utils/html-sanitizer";

export const POST_LIMITS = {
  TITLE_MIN: 5,
  TITLE_MAX: 150,
  SLUG_MIN: 3,
  SLUG_MAX: 180,
  EXCERPT_MAX: 300,
  BODY_MIN_PUBLISH: 100,
  BODY_MAX: 50_000,
  SEO_TITLE_MAX: 70,
  SEO_DESC_MAX: 160,
} as const;

export const languageCodeSchema = z.enum(["en", "ne"]);
export const postStatusSchema = z.enum(["draft", "published", "archived"]);

export const translationInputSchema = z.object({
  language_code: languageCodeSchema,
  title: z
    .string()
    .trim()
    .min(POST_LIMITS.TITLE_MIN, `Title must be at least ${POST_LIMITS.TITLE_MIN} characters`)
    .max(POST_LIMITS.TITLE_MAX, `Title cannot exceed ${POST_LIMITS.TITLE_MAX} characters`),
  slug: z
    .string()
    .trim()
    .min(POST_LIMITS.SLUG_MIN, `Slug must be at least ${POST_LIMITS.SLUG_MIN} characters`)
    .max(POST_LIMITS.SLUG_MAX, `Slug cannot exceed ${POST_LIMITS.SLUG_MAX} characters`)
    .regex(/^[\p{L}\p{M}\p{N}-]+$/u, "Slug may only contain letters, numbers, and hyphens")
    .optional(),
  excerpt: z
    .string()
    .trim()
    .max(POST_LIMITS.EXCERPT_MAX, `Excerpt cannot exceed ${POST_LIMITS.EXCERPT_MAX} characters`)
    .nullable()
    .optional(),
  content: z
    .string()
    .trim()
    .max(POST_LIMITS.BODY_MAX, `Article body cannot exceed ${POST_LIMITS.BODY_MAX} characters`)
    .nullable()
    .optional(),
  meta_title: z
    .string()
    .trim()
    .max(POST_LIMITS.SEO_TITLE_MAX, `SEO title cannot exceed ${POST_LIMITS.SEO_TITLE_MAX} characters`)
    .nullable()
    .optional(),
  meta_description: z
    .string()
    .trim()
    .max(
      POST_LIMITS.SEO_DESC_MAX,
      `SEO description cannot exceed ${POST_LIMITS.SEO_DESC_MAX} characters`
    )
    .nullable()
    .optional(),
});

export const postMediaItemSchema = z.object({
  media_id: z.string().uuid("Invalid media UUID"),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const createPostSchema = z
  .object({
    category_id: z.string().uuid("Valid category_id UUID is required"),
    featured_image_id: z.string().uuid("Invalid featured_image_id UUID").nullable().optional(),
    status: postStatusSchema.default("draft"),
    published_at: z.string().datetime().nullable().optional(),
    translations: z
      .array(translationInputSchema)
      .min(1, "At least one translation (en or ne) is required")
      .max(2),
    media: z.array(postMediaItemSchema).default([]),
  })
  .strict()
  .superRefine((data, ctx) => {
    const langs = new Set(data.translations.map((t) => t.language_code));
    if (langs.size !== data.translations.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Duplicate language_code entries are not allowed",
        path: ["translations"],
      });
    }
    if (data.status === "published") {
      data.translations.forEach((tr, idx) => {
        const plainLen = stripHtmlToText(tr.content).length;
        if (plainLen < POST_LIMITS.BODY_MIN_PUBLISH) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Published article body must be at least ${POST_LIMITS.BODY_MIN_PUBLISH} characters (currently ${plainLen})`,
            path: ["translations", idx, "content"],
          });
        }
      });
    }
  });

export const updatePostSchema = z
  .object({
    category_id: z.string().uuid("Invalid category_id UUID").optional(),
    featured_image_id: z.string().uuid("Invalid featured_image_id UUID").nullable().optional(),
    status: postStatusSchema.optional(),
    published_at: z.string().datetime().nullable().optional(),
    translations: z.array(translationInputSchema).min(1).max(2).optional(),
    media: z.array(postMediaItemSchema).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.translations) {
      const langs = new Set(data.translations.map((t) => t.language_code));
      if (langs.size !== data.translations.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Duplicate language_code entries are not allowed",
          path: ["translations"],
        });
      }
      if (data.status === "published") {
        data.translations.forEach((tr, idx) => {
          const plainLen = stripHtmlToText(tr.content).length;
          if (plainLen < POST_LIMITS.BODY_MIN_PUBLISH) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Published article body must be at least ${POST_LIMITS.BODY_MIN_PUBLISH} characters (currently ${plainLen})`,
              path: ["translations", idx, "content"],
            });
          }
        });
      }
    }
  });

export const updatePostStatusSchema = z
  .object({
    status: postStatusSchema,
  })
  .strict();

export const postIdParamSchema = z.object({
  id: z.string().uuid("Invalid post UUID"),
});

export const postSlugParamSchema = z.object({
  slug: z.string().trim().min(1).max(255),
});

export const publicPostsQuerySchema = z.object({
  lang: languageCodeSchema.default("en"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  category: z.string().trim().min(1).max(160).optional(),
  search: z.string().trim().min(1).max(200).optional(),
});

export const publicPostDetailQuerySchema = z.object({
  lang: languageCodeSchema.default("en"),
});

export const adminPostsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: postStatusSchema.optional(),
  category_id: z.string().uuid().optional(),
  lang: z.enum(["en", "ne", "both"]).optional(),
  sort: z.enum(["newest", "oldest"]).default("newest"),
  search: z.string().trim().min(1).max(200).optional(),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
export type LanguageCode = z.infer<typeof languageCodeSchema>;
export type PostStatus = z.infer<typeof postStatusSchema>;
