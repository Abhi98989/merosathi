import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { env } from "../config/env";
import { ApiError } from "../utils/errors";
import { sendError } from "../utils/api-response";

interface PgError extends Error {
  code?: string;
  constraint?: string;
}

export function notFoundHandler(_req: Request, res: Response) {
  return sendError(res, "Route not found", 404);
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) {
    return sendError(res, err.message, err.statusCode, err.errors);
  }

  if (err instanceof SyntaxError && "body" in err) {
    return sendError(res, "Invalid JSON request body", 400);
  }

  if (err instanceof ZodError) {
    const issues = err.issues.map((i) => ({
      field: i.path.join("."),
      message: i.message,
    }));
    return sendError(res, "Validation failed", 400, issues);
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Uploaded file exceeds maximum allowed size"
        : err.message;
    return sendError(res, message, 400);
  }

  const pgErr = err as PgError;
  if (pgErr && typeof pgErr.code === "string") {
    if (pgErr.code === "23505") {
      return sendError(res, "A record with this unique value already exists", 409);
    }
    if (pgErr.code === "23503") {
      return sendError(
        res,
        "Operation blocked by related database records or invalid foreign key reference",
        409
      );
    }
    if (pgErr.code === "22P02") {
      return sendError(res, "Invalid identifier format", 400);
    }
    if (pgErr.code === "23514") {
      return sendError(res, "Database constraint check failed", 400);
    }
  }

  console.error(
    JSON.stringify({
      level: "error",
      event: "unhandled_api_error",
      requestId: res.getHeader("X-Request-Id"),
      message: err instanceof Error ? err.message : String(err),
      ...(env.NODE_ENV !== "production" && err instanceof Error ? { stack: err.stack } : {}),
      timestamp: new Date().toISOString(),
    })
  );

  return sendError(res, "Internal server error", 500);
}
