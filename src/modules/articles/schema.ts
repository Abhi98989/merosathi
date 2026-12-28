import { ArticleStatus, Language } from "@prisma/client";
import { z } from "zod";
import { extractYoutubeVideoId } from "@/lib/sanitize";

export const youtubeEmbedSchema = z
  .object({
    urlOrId: z.string().min(1),
    titleNe: z.string().max(200).optional().default(""),
    titleEn: z.string().max(200).optional().default(""),
  })
  .transform((item, ctx) => {
    const videoId = extractYoutubeVideoId(item.urlOrId);
    if (!videoId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Invalid YouTube URL or video ID",
        path: ["urlOrId"],
      });
      return z.NEVER;
    }
    return {
      videoId,
      titleNe: item.titleNe,
      titleEn: item.titleEn,
    };
  });

export const articleTranslationInputSchema = z.object({
  language: z.nativeEnum(Language),
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(220),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(220)
    .regex(/^[\p{L}\p{N}-]+$/u, "Slug may only contain letters, numbers, and hyphens"),
  excerpt: z.string().trim().min(10, "Excerpt must be at least 10 characters").max(500),
  content: z.string().trim().min(20, "Article content is required"),
  seoTitle: z.string().trim().max(160).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  ogImageId: z.string().cuid().optional().nullable(),
  canonicalUrl: z.string().url().optional().nullable().or(z.literal("")),
});

export const articleUpsertSchema = z.object({
  status: z.nativeEnum(ArticleStatus).default(ArticleStatus.DRAFT),
  isFeatured: z.boolean().default(false),
  featuredOrder: z.coerce.number().int().min(0).max(999).default(0),
  categoryId: z.string().cuid("Valid category is required"),
  authorId: z.string().cuid("Valid author is required"),
  featuredImageId: z.string().cuid().optional().nullable(),
  tagIds: z.array(z.string().cuid()).default([]),
  galleryMedia: z
    .array(
      z.object({
        mediaId: z.string().cuid(),
        sortOrder: z.number().int().min(0).default(0),
        captionNe: z.string().max(300).optional().nullable(),
        captionEn: z.string().max(300).optional().nullable(),
      })
    )
    .default([]),
  youtubeEmbeds: z.array(youtubeEmbedSchema).default([]),
  publishedAt: z.string().datetime().optional().nullable(),
  translations: z
    .array(articleTranslationInputSchema)
    .min(1, "At least one language version (Nepali or English) is required")
    .max(2),
});

export type ArticleUpsertInput = z.infer<typeof articleUpsertSchema>;
