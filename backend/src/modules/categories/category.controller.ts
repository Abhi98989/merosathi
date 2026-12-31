import { Request, Response, NextFunction } from "express";
import { sendSuccess } from "../../utils/api-response";
import { categoryService } from "./category.service";

export const categoryController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await categoryService.listCategories();
      return sendSuccess(res, "Categories retrieved successfully", categories);
    } catch (err) {
      return next(err);
    }
  },

  async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await categoryService.getCategoryBySlug(String(req.params.slug));
      return sendSuccess(res, "Category retrieved successfully", category);
    } catch (err) {
      return next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const created = await categoryService.createCategory(req.body);
      return sendSuccess(res, "Category created successfully", created, 201);
    } catch (err) {
      return next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await categoryService.updateCategory(String(req.params.id), req.body);
      return sendSuccess(res, "Category updated successfully", updated);
    } catch (err) {
      return next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await categoryService.deleteCategory(String(req.params.id));
      return sendSuccess(res, "Category deleted successfully", { deleted: true });
    } catch (err) {
      return next(err);
    }
  },
};
