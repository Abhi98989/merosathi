import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import {
  loginRateLimiter,
  passwordChangeRateLimiter,
} from "../../middleware/rate-limit.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { authController } from "./auth.controller";
import { changePasswordSchema, loginSchema } from "./auth.validation";

export const authRoutes = Router();

authRoutes.post("/login", loginRateLimiter, validateBody(loginSchema), authController.login);
authRoutes.post("/logout", authController.logout);
authRoutes.get("/me", authenticate, authController.me);
authRoutes.post(
  "/change-password",
  authenticate,
  passwordChangeRateLimiter,
  validateBody(changePasswordSchema),
  authController.changePassword
);
