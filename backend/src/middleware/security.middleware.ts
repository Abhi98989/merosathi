import crypto from "crypto";
import { Request, Response, NextFunction } from "express";
import { env } from "../config/env";
import { AUTH_COOKIE_NAME } from "./auth.middleware";
import { ForbiddenError } from "../utils/errors";

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function getAllowedOrigins(): string[] {
  return env.CORS_ORIGIN.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  const incoming = req.headers["x-request-id"];
  const requestId =
    typeof incoming === "string" && incoming.length <= 64 ? incoming : crypto.randomUUID();
  res.setHeader("X-Request-Id", requestId);
  next();
}

/**
 * Verifies Origin / Referer against the trusted CORS allowlist whenever a
 * state-changing request relies on cookie-based authentication (CSRF protection).
 */
export function csrfOriginProtection(req: Request, _res: Response, next: NextFunction) {
  if (!STATE_CHANGING_METHODS.has(req.method.toUpperCase())) {
    return next();
  }

  const hasBearer = Boolean(req.headers.authorization?.startsWith("Bearer "));
  const hasAuthCookie = Boolean(req.headers.cookie?.includes(`${AUTH_COOKIE_NAME}=`));

  // Only enforce origin check when cookie auth is used without explicit Bearer token
  if (!hasAuthCookie || hasBearer) {
    return next();
  }

  const originHeader = req.headers.origin;
  const refererHeader = req.headers.referer;
  const allowed = getAllowedOrigins();

  const matchesAllowed = (value: string | undefined): boolean => {
    if (!value) return false;
    try {
      const parsed = new URL(value);
      return allowed.includes(parsed.origin);
    } catch {
      return false;
    }
  };

  if (matchesAllowed(originHeader) || matchesAllowed(refererHeader)) {
    return next();
  }

  return next(new ForbiddenError("CSRF check failed: untrusted request origin"));
}

/**
 * Sets public HTTP caching headers for read-only published content.
 */
export function publicCacheControl(maxAgeSeconds = 60, swrSeconds = 300) {
  return (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader(
      "Cache-Control",
      `public, max-age=${maxAgeSeconds}, stale-while-revalidate=${swrSeconds}`
    );
    res.setHeader("Vary", "Accept-Language, Origin");
    next();
  };
}

/**
 * Prevents browsers and proxies from caching sensitive admin or auth responses.
 */
export function privateNoStore(_req: Request, res: Response, next: NextFunction) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
}
