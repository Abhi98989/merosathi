import { Request, Response, NextFunction } from "express";
import { buildPagination, sendSuccess } from "../../utils/api-response";
import { postService } from "./post.service";
import { LanguageCode, PostStatus } from "./post.validation";

export const postController = {
  async listPublic(req: Request, res: Response, next: NextFunction) {
    try {
      const lang = (req.query.lang as LanguageCode) || "en";
      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 10);
      const categorySlug = req.query.category as string | undefined;
      const search = req.query.search as string | undefined;

      const { items, total } = await postService.listPublicPosts({
        lang,
        page,
        limit,
        categorySlug,
        search,
      });

      return sendSuccess(
        res,
        "Posts retrieved successfully",
        items,
        200,
        buildPagination(page, limit, total)
      );
    } catch (err) {
      return next(err);
    }
  },

  async listPublicByCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const lang = (req.query.lang as LanguageCode) || "en";
      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 10);
      const categorySlug = String(req.params.slug);

      const { items, total } = await postService.listPublicPostsByCategory({
        categorySlug,
        lang,
        page,
        limit,
      });

      return sendSuccess(
        res,
        "Category posts retrieved successfully",
        items,
        200,
        buildPagination(page, limit, total)
      );
    } catch (err) {
      return next(err);
    }
  },

  async getPublicBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const lang = (req.query.lang as LanguageCode) || "en";
      const slug = String(req.params.slug);
      const post = await postService.getPublicPostBySlug(lang, slug);
      return sendSuccess(res, "Post retrieved successfully", post);
    } catch (err) {
      return next(err);
    }
  },

  async listAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 20);
      const status = req.query.status as PostStatus | undefined;
      const categoryId = req.query.category_id as string | undefined;
      const lang = req.query.lang as "en" | "ne" | "both" | undefined;
      const sort = (req.query.sort as "newest" | "oldest" | undefined) ?? "newest";
      const search = req.query.search as string | undefined;

      const { items, total } = await postService.listAdminPosts({
        page,
        limit,
        status,
        categoryId,
        lang,
        sort,
        search,
      });

      return sendSuccess(
        res,
        "Admin posts retrieved successfully",
        items,
        200,
        buildPagination(page, limit, total)
      );
    } catch (err) {
      return next(err);
    }
  },

  async getAdminById(req: Request, res: Response, next: NextFunction) {
    try {
      const post = await postService.getAdminPostById(String(req.params.id));
      return sendSuccess(res, "Post retrieved successfully", post);
    } catch (err) {
      return next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const created = await postService.createPost(req.body, req.user!);
      return sendSuccess(res, "Post created successfully", created, 201);
    } catch (err) {
      return next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await postService.updatePost(String(req.params.id), req.body, req.user!);
      return sendSuccess(res, "Post updated successfully", updated);
    } catch (err) {
      return next(err);
    }
  },

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await postService.updatePostStatus(
        String(req.params.id),
        req.body.status,
        req.user!
      );
      return sendSuccess(res, "Post status updated successfully", updated);
    } catch (err) {
      return next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await postService.deletePost(String(req.params.id));
      return sendSuccess(res, "Post deleted successfully", { deleted: true });
    } catch (err) {
      return next(err);
    }
  },
};
