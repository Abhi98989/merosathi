import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { AppError, RateLimitError } from "./errors";
import { logger } from "./logger";

export interface ApiSuccessEnvelope<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorEnvelope {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function ok<T>(data: T, meta?: Record<string, unknown>, init?: ResponseInit) {
  const body: ApiSuccessEnvelope<T> = meta ? { success: true, data, meta } : { success: true, data };
  return NextResponse.json(body, { status: 200, ...init });
}

export function created<T>(data: T, meta?: Record<string, unknown>) {
  const body: ApiSuccessEnvelope<T> = meta ? { success: true, data, meta } : { success: true, data };
  return NextResponse.json(body, { status: 201 });
}

export function parsePagination(searchParams: URLSearchParams, defaultLimit = 12, maxLimit = 50) {
  const pageRaw = Number.parseInt(searchParams.get("page") || "1", 10);
  const limitRaw = Number.parseInt(searchParams.get("limit") || String(defaultLimit), 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, maxLimit) : defaultLimit;
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip") || "unknown";
}

export function handleApiError(err: unknown): NextResponse<ApiErrorEnvelope> {
  if (err instanceof RateLimitError) {
    return NextResponse.json(
      {
        success: false,
        error: { code: err.code, message: err.message, details: err.details },
      },
      {
        status: err.statusCode,
        headers: { "Retry-After": String(err.retryAfterSeconds) },
      }
    );
  }

  if (err instanceof AppError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: err.code,
          message: err.message,
          ...(err.details !== undefined ? { details: err.details } : {}),
        },
      },
      { status: err.statusCode }
    );
  }

  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Validation failed",
          details: err.flatten().fieldErrors,
        },
      },
      { status: 400 }
    );
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "CONFLICT",
            message: "A record with this unique value already exists",
          },
        },
        { status: 409 }
      );
    }
    if (err.code === "P2025") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Requested record was not found",
          },
        },
        { status: 404 }
      );
    }
  }

  logger.error("api_unhandled_error", {
    message: err instanceof Error ? err.message : String(err),
  });

  return NextResponse.json(
    {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred",
      },
    },
    { status: 500 }
  );
}
