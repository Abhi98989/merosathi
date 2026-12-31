import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { query, withTransaction } from "../../config/database";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { sendSuccess } from "../../utils/api-response";

const updateSettingsSchema = z.record(z.string().min(1).max(120), z.unknown());

export const adminSettingsRoutes = Router();

adminSettingsRoutes.use(authenticate, requireRoles("admin"));

adminSettingsRoutes.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await query<{
      setting_key: string;
      setting_value: unknown;
      updated_at: Date;
    }>(`SELECT setting_key, setting_value, updated_at FROM settings ORDER BY setting_key ASC`);

    const map: Record<string, unknown> = {};
    for (const row of result.rows) {
      map[row.setting_key] = row.setting_value;
    }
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
          await client.query(
            `INSERT INTO settings (setting_key, setting_value, updated_by)
             VALUES ($1, $2::jsonb, $3)
             ON CONFLICT (setting_key) DO UPDATE
               SET setting_value = EXCLUDED.setting_value,
                   updated_by = EXCLUDED.updated_by`,
            [key, JSON.stringify(val ?? {}), actorId]
          );
        }
      });

      return sendSuccess(res, "Website settings updated", payload);
    } catch (err) {
      return next(err);
    }
  }
);
