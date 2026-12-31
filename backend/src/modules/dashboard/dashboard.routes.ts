import { Router, Request, Response, NextFunction } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";
import { sendSuccess } from "../../utils/api-response";
import { dashboardRepository } from "./dashboard.repository";

export const adminDashboardRoutes = Router();

adminDashboardRoutes.use(authenticate, requireRoles("admin", "editor"));

adminDashboardRoutes.get("/stats", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await dashboardRepository.getStats();
    return sendSuccess(res, "Dashboard statistics retrieved", stats);
  } catch (err) {
    return next(err);
  }
});

adminDashboardRoutes.get(
  "/recent-posts",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const recent = await dashboardRepository.getRecentPosts(6);
      return sendSuccess(res, "Recent posts retrieved", recent);
    } catch (err) {
      return next(err);
    }
  }
);
