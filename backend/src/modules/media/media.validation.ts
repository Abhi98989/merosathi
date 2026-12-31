import { z } from "zod";

export const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export const ALLOWED_VIDEO_MIMES = new Set(["video/mp4", "video/webm"]);

export const mediaIdParamSchema = z.object({
  id: z.string().uuid("Invalid media UUID"),
});

export const mediaListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  media_type: z.enum(["image", "video"]).optional(),
  search: z.string().trim().min(1).max(200).optional(),
});
