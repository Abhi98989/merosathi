import fs from "fs/promises";
import path from "path";
import { env } from "../../config/env";
import { BadRequestError, ConflictError, NotFoundError } from "../../utils/errors";
import { verifyUploadedFileSignature } from "../../utils/file-signature";
import { mediaRepository, MediaType } from "./media.repository";
import { ALLOWED_IMAGE_MIMES, ALLOWED_VIDEO_MIMES } from "./media.validation";

export function classifyMediaType(mimeType: string): MediaType | null {
  if (ALLOWED_IMAGE_MIMES.has(mimeType)) return "image";
  if (ALLOWED_VIDEO_MIMES.has(mimeType)) return "video";
  return null;
}

export const mediaService = {
  async saveUploadedFile(file: Express.Multer.File | undefined, uploadedBy: string) {
    if (!file) {
      throw new BadRequestError("File upload is required (field name: file)");
    }

    const declaredType = classifyMediaType(file.mimetype);
    if (!declaredType) {
      await fs.unlink(file.path).catch(() => {});
      throw new BadRequestError(
        "Unsupported file type. Allowed images: JPEG, PNG, WebP, AVIF. Allowed videos: MP4, WebM."
      );
    }

    // Verify actual binary magic bytes — never trust client MIME or file extension
    const verified = await verifyUploadedFileSignature(file.path);
    if (!verified || verified.mediaType !== declaredType) {
      await fs.unlink(file.path).catch(() => {});
      throw new BadRequestError(
        "File content signature does not match a valid supported image or video format"
      );
    }

    const maxBytes =
      verified.mediaType === "image" ? env.MAX_IMAGE_SIZE_BYTES : env.MAX_VIDEO_SIZE_BYTES;
    if (file.size > maxBytes) {
      await fs.unlink(file.path).catch(() => {});
      throw new BadRequestError(
        `${verified.mediaType === "image" ? "Image" : "Video"} exceeds maximum size of ${Math.round(
          maxBytes / 1024 / 1024
        )} MB`
      );
    }

    const safeFileName = file.filename.replace(/\.upload$/, "") + verified.extension;
    const uploadRoot = path.resolve(process.cwd(), env.UPLOAD_DIR);
    const finalPath = path.resolve(uploadRoot, path.basename(safeFileName));

    if (!finalPath.startsWith(uploadRoot + path.sep)) {
      await fs.unlink(file.path).catch(() => {});
      throw new BadRequestError("Invalid upload destination path");
    }

    await fs.rename(file.path, finalPath);

    const baseUrl = env.PUBLIC_UPLOAD_BASE_URL.replace(/\/$/, "");
    const fileUrl = `${baseUrl}/${path.basename(safeFileName)}`;

    try {
      return await mediaRepository.create({
        fileName: path.basename(safeFileName),
        fileUrl,
        mediaType: verified.mediaType,
        mimeType: verified.mimeType,
        fileSize: file.size,
        uploadedBy,
      });
    } catch (err) {
      await fs.unlink(finalPath).catch(() => {});
      throw err;
    }
  },

  async listMedia(params: {
    page: number;
    limit: number;
    mediaType?: MediaType;
    search?: string;
  }) {
    return mediaRepository.findAll(params);
  },

  async deleteMedia(id: string) {
    const existing = await mediaRepository.findById(id);
    if (!existing) throw new NotFoundError("Media file not found");

    const refs = await mediaRepository.countReferences(id);
    if (refs > 0) {
      throw new ConflictError(
        `Cannot delete media while it is referenced by ${refs} post record(s)`
      );
    }

    await mediaRepository.deleteById(id);

    const uploadRoot = path.resolve(process.cwd(), env.UPLOAD_DIR);
    const safeName = path.basename(existing.file_name);
    const fullPath = path.resolve(uploadRoot, safeName);
    if (fullPath.startsWith(uploadRoot + path.sep)) {
      await fs.unlink(fullPath).catch(() => {});
    }
  },
};
