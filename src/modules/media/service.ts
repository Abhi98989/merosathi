import crypto from "crypto";
import { prisma } from "@/lib/db";
import { getEnv, isDatabaseConfigured } from "@/lib/env";
import { ValidationError } from "@/lib/errors";
import { AuthenticatedUser } from "@/modules/auth/permissions";
import { recordAuditLog } from "@/modules/audit-logs/service";
import { getMediaStorage } from "./storage";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

/**
 * Verifies file magic bytes match an allowed image format to prevent spoofed Content-Type uploads.
 */
export function verifyImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/avif") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }
  return false;
}

export async function uploadMediaFile(
  params: {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
    altTextNe?: string;
    altTextEn?: string;
  },
  actor: AuthenticatedUser
) {
  const env = getEnv();
  const ext = ALLOWED_MIME_TYPES[params.mimeType];
  if (!ext) {
    throw new ValidationError("Unsupported file type. Allowed: JPEG, PNG, WebP, AVIF");
  }

  if (params.buffer.length === 0 || params.buffer.length > env.MEDIA_MAX_UPLOAD_BYTES) {
    throw new ValidationError(
      `File size must be between 1 byte and ${Math.round(env.MEDIA_MAX_UPLOAD_BYTES / 1024 / 1024)} MB`
    );
  }

  if (!verifyImageMagicBytes(params.buffer, params.mimeType)) {
    throw new ValidationError("Uploaded file content does not match its declared image type");
  }

  const now = new Date();
  const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const filename = `${crypto.randomUUID()}.${ext}`;
  const storageKey = `${folder}/${filename}`;

  const storage = getMediaStorage();
  const stored = await storage.put(storageKey, params.buffer, params.mimeType);

  const media = await prisma.media.create({
    data: {
      filename,
      originalName: params.originalName.slice(0, 200),
      mimeType: params.mimeType,
      sizeBytes: params.buffer.length,
      storageProvider: stored.storageProvider,
      storageKey: stored.storageKey,
      url: stored.url,
      altTextNe: params.altTextNe || null,
      altTextEn: params.altTextEn || null,
      uploadedById: actor.id,
    },
  });

  await recordAuditLog({
    userId: actor.id,
    action: "media.upload",
    entityType: "Media",
    entityId: media.id,
    metadata: { filename: media.filename, sizeBytes: media.sizeBytes, mimeType: media.mimeType },
  });

  return media;
}

export async function listMedia(page = 1, limit = 24) {
  if (!isDatabaseConfigured()) return { items: [], total: 0 };
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    prisma.media.findMany({
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.media.count(),
  ]);
  return { items, total };
}

export async function deleteMedia(id: string, actor: AuthenticatedUser) {
  const existing = await prisma.media.findUnique({ where: { id } });
  if (!existing) return;
  const storage = getMediaStorage();
  await storage.delete(existing.storageKey);
  await prisma.media.delete({ where: { id } });
  await recordAuditLog({
    userId: actor.id,
    action: "media.delete",
    entityType: "Media",
    entityId: id,
  });
}
