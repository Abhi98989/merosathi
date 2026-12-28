import { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/http";
import { requirePermission } from "@/modules/auth/guards";
import { PERMISSIONS } from "@/modules/auth/permissions";
import {
  getWebsiteSettings,
  updateWebsiteSettings,
  websiteSettingsUpdateSchema,
} from "@/modules/website-settings/service";

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.SETTINGS_MANAGE);
    return ok(await getWebsiteSettings());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.SETTINGS_MANAGE);
    const input = websiteSettingsUpdateSchema.parse(await req.json());
    return ok(await updateWebsiteSettings(input, actor));
  } catch (err) {
    return handleApiError(err);
  }
}
