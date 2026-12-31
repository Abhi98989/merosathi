import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const DEV_DEFAULT_JWT_SECRET = "dev-only-jwt-secret-change-in-production-32chars";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  APP_URL: z.string().url().default("http://localhost:4000"),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  TRUST_PROXY: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  DATABASE_URL: z
    .string()
    .min(1)
    .default("postgresql://postgres:postgres@localhost:5432/merosathi"),
  DB_POOL_MAX: z.coerce.number().int().min(1).max(50).default(10),
  DB_SSL: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  JWT_SECRET: z
    .string()
    .min(16, "JWT_SECRET must be at least 16 characters")
    .default(DEV_DEFAULT_JWT_SECRET),
  JWT_EXPIRES_IN: z.string().default("7d"),
  EDITOR_CAN_PUBLISH: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  UPLOAD_DIR: z.string().default("uploads"),
  PUBLIC_UPLOAD_BASE_URL: z.string().default("http://localhost:4000/uploads"),
  MAX_IMAGE_SIZE_BYTES: z.coerce.number().int().positive().default(5 * 1024 * 1024),
  MAX_VIDEO_SIZE_BYTES: z.coerce.number().int().positive().default(100 * 1024 * 1024),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(200),
  LOGIN_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
  UPLOAD_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(30),
  SEARCH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(60),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid backend environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

if (
  parsed.data.NODE_ENV === "production" &&
  (parsed.data.JWT_SECRET === DEV_DEFAULT_JWT_SECRET || parsed.data.JWT_SECRET.length < 32)
) {
  console.error(
    "FATAL: JWT_SECRET must be explicitly set to a strong secret (>= 32 chars) in production."
  );
  process.exit(1);
}

export const env = parsed.data;
