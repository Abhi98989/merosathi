import { Request, Response, NextFunction } from "express";
import { buildPagination, sendSuccess } from "../../utils/api-response";
import { mediaService } from "./media.service";
import { MediaType } from "./media.repository";

export const mediaController = {
  async upload(req: Request, res: Response, next: NextFunction) {
    try {
      const created = await mediaService.saveUploadedFile(req.file, req.user!.id);
      return sendSuccess(res, "Media uploaded successfully", created, 201);
    } catch (err) {
      return next(err);
    }
  },

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 20);
      const mediaType = req.query.media_type as MediaType | undefined;
      const search = req.query.search as string | undefined;

      const { items, total } = await mediaService.listMedia({ page, limit, mediaType, search });
      return sendSuccess(
        res,
        "Media retrieved successfully",
        items,
        200,
        buildPagination(page, limit, total)
      );
    } catch (err) {
      return next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await mediaService.deleteMedia(String(req.params.id));
      return sendSuccess(res, "Media deleted successfully", { deleted: true });
    } catch (err) {
      return next(err);
    }
  },
};
