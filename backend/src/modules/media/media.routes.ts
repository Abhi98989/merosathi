import crypto from "crypto";
import fs from "fs";
import path from "path";
import { Router } from "express";
import multer from "multer";
import { env } from "../../config/env";
import { authenticate } from "../../middleware/auth.middleware";
import { uploadRateLimiter } from "../../middleware/rate-limit.middleware";
import { requireRoles } from "../../middleware/role.middleware";
import { validateParams, validateQuery } from "../../middleware/validate.middleware";
import { BadRequestError } from "../../utils/errors";
import { mediaController } from "./media.controller";
import { classifyMediaType } from "./media.service";
import { mediaIdParamSchema, mediaListQuerySchema } from "./media.validation";

const uploadDir = path.resolve(process.cwd(), env.UPLOAD_DIR);
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, _file, cb) => {
    // Never trust user-supplied filename or extension; final extension is set after magic-byte check.
    cb(null, `${Date.now()}-${crypto.randomUUID()}.upload`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: Math.max(env.MAX_IMAGE_SIZE_BYTES, env.MAX_VIDEO_SIZE_BYTES),
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!classifyMediaType(file.mimetype)) {
      return cb(
        new BadRequestError(
          "Unsupported file type. Allowed images: JPEG, PNG, WebP, AVIF. Allowed videos: MP4, WebM."
        )
      );
    }
    return cb(null, true);
  },
});

export const adminMediaRoutes = Router();

adminMediaRoutes.use(authenticate, requireRoles("admin", "editor"));
adminMediaRoutes.post("/", uploadRateLimiter, upload.single("file"), mediaController.upload);
adminMediaRoutes.get("/", validateQuery(mediaListQuerySchema), mediaController.list);
adminMediaRoutes.delete(
  "/:id",
  requireRoles("admin"),
  validateParams(mediaIdParamSchema),
  mediaController.remove
);
