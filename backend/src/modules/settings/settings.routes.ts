import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { query, withTransaction } from "../../config/database";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { sendSuccess } from "../../utils/api-response";

const optionalUrl = z.string().trim().max(500).optional();

const updateSettingsSchema = z
  .object({
    site_name: z.string().trim().min(2).max(120).optional(),
    site_logo: z.string().trim().max(500).optional(),
    site_description: z.string().trim().max(500).optional(),
    default_language: z.enum(["ne", "en"]).optional(),
    supported_languages: z.array(z.enum(["ne", "en"])).min(1).max(2).optional(),
    contact_email: z.string().trim().email().max(255).or(z.literal("")).optional(),
    contact_phone: z.string().trim().max(50).optional(),
    social_links: z
      .object({
        facebook: optionalUrl,
        youtube: optionalUrl,
        instagram: optionalUrl,
        x: optionalUrl,
      })
      .strict()
      .optional(),
    footer_info: z
      .object({
        copyright: z.string().trim().max(250).optional(),
        tagline: z.string().trim().max(250).optional(),
      })
      .strict()
      .optional(),
    seo_defaults: z
      .object({
        title: z.string().trim().max(120).optional(),
        description: z.string().trim().max(300).optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

async function fetchSettingsMap(): Promise<Record<string, unknown>> {
  const result = await query<{
    setting_key: string;
    setting_value: unknown;
  }>(`SELECT setting_key, setting_value FROM settings ORDER BY setting_key ASC`);

  const map: Record<string, unknown> = {};
  for (const row of result.rows) {
    map[row.setting_key] = row.setting_value;
  }
  return map;
}

export const publicSettingsRoutes = Router();

publicSettingsRoutes.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const map = await fetchSettingsMap();
    return sendSuccess(res, "Public website settings retrieved", map);
  } catch (err) {
    return next(err);
  }
});

export const adminSettingsRoutes = Router();

adminSettingsRoutes.use(authenticate, requireRoles("admin"));

adminSettingsRoutes.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const map = await fetchSettingsMap();
    return sendSuccess(res, "Website settings retrieved", map);
  } catch (err) {
    return next(err);
  }
});

adminSettingsRoutes.put(
  "/",
  validateBody(updateSettingsSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = req.body as Record<string, unknown>;
      const actorId = req.user!.id;

      await withTransaction(async (client) => {
        for (const [key, val] of Object.entries(payload)) {
          if (val === undefined) continue;
          await client.query(
            `INSERT INTO settings (setting_key, setting_value, updated_by)
             VALUES ($1, $2::jsonb, $3)
             ON CONFLICT (setting_key) DO UPDATE
               SET setting_value = EXCLUDED.setting_value,
                   updated_by = EXCLUDED.updated_by`,
            [key, JSON.stringify(val), actorId]
          );
        }
      });

      const updated = await fetchSettingsMap();
      return sendSuccess(res, "Website settings updated", updated);
    } catch (err) {
      return next(err);
    }
  }
);
