import rateLimit from "express-rate-limit";
import { env } from "../config/env";

const createLimiter = (windowMs: number, limit: number, message: string) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      success: false,
      message,
      errors: [],
    },
  });

export const apiRateLimiter = createLimiter(
  env.RATE_LIMIT_WINDOW_MS,
  env.RATE_LIMIT_MAX_REQUESTS,
  "Too many requests, please try again later"
);

export const loginRateLimiter = createLimiter(
  15 * 60 * 1000,
  env.LOGIN_RATE_LIMIT_MAX,
  "Too many login attempts. Please try again after 15 minutes"
);

export const passwordChangeRateLimiter = createLimiter(
  15 * 60 * 1000,
  5,
  "Too many password change attempts. Please try again later"
);

export const uploadRateLimiter = createLimiter(
  15 * 60 * 1000,
  env.UPLOAD_RATE_LIMIT_MAX,
  "Too many file uploads. Please wait before uploading more files"
);

export const searchRateLimiter = createLimiter(
  60 * 1000,
  env.SEARCH_RATE_LIMIT_MAX,
  "Too many search requests. Please slow down"
);
