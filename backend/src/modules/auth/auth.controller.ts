import { Request, Response, NextFunction } from "express";
import { env } from "../../config/env";
import { AUTH_COOKIE_NAME } from "../../middleware/auth.middleware";
import { sendSuccess } from "../../utils/api-response";
import { authService } from "./auth.service";

export const authController = {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body, {
        ip: req.ip,
        requestId: String(res.getHeader("X-Request-Id") ?? ""),
      });
      res.cookie(AUTH_COOKIE_NAME, result.token, {
        httpOnly: true,
        sameSite: "lax",
        secure: env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
      });
      return sendSuccess(res, "Login successful", result);
    } catch (err) {
      return next(err);
    }
  },

  async logout(_req: Request, res: Response) {
    res.clearCookie(AUTH_COOKIE_NAME, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.NODE_ENV === "production",
      path: "/",
    });
    return sendSuccess(res, "Logged out successfully", { loggedOut: true });
  },

  async me(req: Request, res: Response) {
    return sendSuccess(res, "Authenticated user retrieved", req.user);
  },

  async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.changePassword(req.user!.id, req.user!.email, req.body);
      return sendSuccess(res, "Password updated successfully", { updated: true });
    } catch (err) {
      return next(err);
    }
  },
};
