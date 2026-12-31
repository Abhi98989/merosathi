import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";
import { validateBody, validateParams } from "../../middleware/validate.middleware";
import { categoryController } from "./category.controller";
import {
  categoryIdParamSchema,
  categorySlugParamSchema,
  categoryUpsertSchema,
} from "./category.validation";

export const publicCategoryRoutes = Router();
publicCategoryRoutes.get("/", categoryController.list);
publicCategoryRoutes.get(
  "/:slug",
  validateParams(categorySlugParamSchema),
  categoryController.getBySlug
);

export const adminCategoryRoutes = Router();
adminCategoryRoutes.use(authenticate, requireRoles("admin", "editor"));
adminCategoryRoutes.get("/", categoryController.list);
adminCategoryRoutes.post("/", validateBody(categoryUpsertSchema), categoryController.create);
adminCategoryRoutes.put(
  "/:id",
  validateParams(categoryIdParamSchema),
  validateBody(categoryUpsertSchema),
  categoryController.update
);
adminCategoryRoutes.delete(
  "/:id",
  requireRoles("admin"),
  validateParams(categoryIdParamSchema),
  categoryController.remove
);
