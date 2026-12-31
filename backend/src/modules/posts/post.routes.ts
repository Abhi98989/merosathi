import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../../middleware/validate.middleware";
import { postController } from "./post.controller";
import {
  adminPostsQuerySchema,
  createPostSchema,
  postIdParamSchema,
  postSlugParamSchema,
  publicPostDetailQuerySchema,
  publicPostsQuerySchema,
  updatePostSchema,
  updatePostStatusSchema,
} from "./post.validation";

export const publicPostRoutes = Router();
publicPostRoutes.get("/", validateQuery(publicPostsQuerySchema), postController.listPublic);
publicPostRoutes.get(
  "/:slug",
  validateParams(postSlugParamSchema),
  validateQuery(publicPostDetailQuerySchema),
  postController.getPublicBySlug
);

export const adminPostRoutes = Router();
adminPostRoutes.use(authenticate, requireRoles("admin", "editor"));
adminPostRoutes.get("/", validateQuery(adminPostsQuerySchema), postController.listAdmin);
adminPostRoutes.post("/", validateBody(createPostSchema), postController.create);
adminPostRoutes.get("/:id", validateParams(postIdParamSchema), postController.getAdminById);
adminPostRoutes.put(
  "/:id",
  validateParams(postIdParamSchema),
  validateBody(updatePostSchema),
  postController.update
);
adminPostRoutes.patch(
  "/:id/status",
  validateParams(postIdParamSchema),
  validateBody(updatePostStatusSchema),
  postController.updateStatus
);
adminPostRoutes.delete(
  "/:id",
  requireRoles("admin"),
  validateParams(postIdParamSchema),
  postController.remove
);
