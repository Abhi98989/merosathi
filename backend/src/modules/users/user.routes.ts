import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";
import { validateBody, validateParams } from "../../middleware/validate.middleware";
import { userController } from "./user.controller";

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(100),
  role: z.enum(["admin", "editor"]).default("editor"),
});

const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  role: z.enum(["admin", "editor"]).optional(),
  password: z.string().min(8).max(100).optional(),
});

const toggleActiveSchema = z.object({
  is_active: z.boolean(),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(150),
});

const uuidParamSchema = z.object({
  id: z.string().uuid("Invalid user UUID"),
});

export const adminUserRoutes = Router();

adminUserRoutes.use(authenticate, requireRoles("admin"));
adminUserRoutes.get("/", userController.list);
adminUserRoutes.post("/", validateBody(createUserSchema), userController.create);
adminUserRoutes.get("/:id", validateParams(uuidParamSchema), userController.getById);
adminUserRoutes.put(
  "/:id",
  validateParams(uuidParamSchema),
  validateBody(updateUserSchema),
  userController.update
);
adminUserRoutes.patch(
  "/:id/status",
  validateParams(uuidParamSchema),
  validateBody(toggleActiveSchema),
  userController.toggleActive
);

export const adminProfileRoutes = Router();
adminProfileRoutes.use(authenticate);
adminProfileRoutes.get("/", userController.getProfile);
adminProfileRoutes.put("/", validateBody(updateProfileSchema), userController.updateProfile);
