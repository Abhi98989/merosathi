import path from "path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import { checkDatabaseHealth } from "./config/database";
import { apiRateLimiter, searchRateLimiter } from "./middleware/rate-limit.middleware";
import {
  csrfOriginProtection,
  getAllowedOrigins,
  privateNoStore,
  publicCacheControl,
  requestIdMiddleware,
} from "./middleware/security.middleware";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { ForbiddenError } from "./utils/errors";
import { validateParams, validateQuery } from "./middleware/validate.middleware";
import { authRoutes } from "./modules/auth/auth.routes";
import { adminProfileRoutes, adminUserRoutes } from "./modules/users/user.routes";
import { adminDashboardRoutes } from "./modules/dashboard/dashboard.routes";
import { adminSettingsRoutes, publicSettingsRoutes } from "./modules/settings/settings.routes";
import {
  adminCategoryRoutes,
  publicCategoryRoutes,
} from "./modules/categories/category.routes";
import { categorySlugParamSchema } from "./modules/categories/category.validation";
import { adminPostRoutes, publicPostRoutes } from "./modules/posts/post.routes";
import { postController } from "./modules/posts/post.controller";
import { publicPostsQuerySchema } from "./modules/posts/post.validation";
import { adminMediaRoutes } from "./modules/media/media.routes";
import { sendSuccess } from "./utils/api-response";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  if (env.TRUST_PROXY) {
    app.set("trust proxy", 1);
  }

  app.use(requestIdMiddleware);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      frameguard: { action: "deny" },
      hsts: env.NODE_ENV === "production" ? { maxAge: 31536000, includeSubDomains: true } : false,
    })
  );

  const allowedOrigins = getAllowedOrigins();
  app.use(
    cors({
      origin: (origin, cb) => {
        // Allow same-origin / server-to-server requests without Origin header
        if (!origin || allowedOrigins.includes(origin)) {
          return cb(null, true);
        }
        return cb(new ForbiddenError("CORS origin not allowed"));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
    })
  );

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));
  app.use(apiRateLimiter);
  app.use("/api/v1", csrfOriginProtection);

  // Serve uploaded files safely with immutable cache and strict non-executable headers
  app.use(
    "/uploads",
    express.static(path.resolve(process.cwd(), env.UPLOAD_DIR), {
      dotfiles: "deny",
      etag: true,
      index: false,
      maxAge: "365d",
      immutable: true,
      setHeaders: (res) => {
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      },
    })
  );

  // Health Check
  app.get("/api/v1/health", privateNoStore, async (_req, res) => {
    let db = "connected";
    try {
      await checkDatabaseHealth();
    } catch {
      db = "disconnected";
    }
    return sendSuccess(
      res,
      db === "connected" ? "Service healthy" : "Service degraded (database unreachable)",
      { status: db === "connected" ? "ok" : "degraded", database: db },
      db === "connected" ? 200 : 503
    );
  });

  // Authentication (private, never cached)
  app.use("/api/v1/auth", privateNoStore, authRoutes);

  // Public Settings (HTTP cached)
  app.use("/api/v1/settings", publicCacheControl(300, 600), publicSettingsRoutes);

  // Public Categories + Category Posts (HTTP cached, language-varied)
  app.use("/api/v1/categories", publicCacheControl(120, 600), publicCategoryRoutes);
  app.get(
    "/api/v1/categories/:slug/posts",
    publicCacheControl(60, 300),
    searchRateLimiter,
    validateParams(categorySlugParamSchema),
    validateQuery(publicPostsQuerySchema),
    postController.listPublicByCategory
  );

  // Public Posts (HTTP cached, search rate-limited)
  app.use("/api/v1/posts", publicCacheControl(60, 300), searchRateLimiter, publicPostRoutes);

  // Protected Admin Routes (private, never cached)
  app.use("/api/v1/admin", privateNoStore);
  app.use("/api/v1/admin/dashboard", adminDashboardRoutes);
  app.use("/api/v1/admin/users", adminUserRoutes);
  app.use("/api/v1/admin/profile", adminProfileRoutes);
  app.use("/api/v1/admin/settings", adminSettingsRoutes);
  app.use("/api/v1/admin/categories", adminCategoryRoutes);
  app.use("/api/v1/admin/posts", adminPostRoutes);
  app.use("/api/v1/admin/media", adminMediaRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
