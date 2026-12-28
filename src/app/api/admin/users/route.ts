import { NextRequest } from "next/server";
import { z } from "zod";
import { created, handleApiError, ok } from "@/lib/http";
import { requirePermission } from "@/modules/auth/guards";
import { PERMISSIONS } from "@/modules/auth/permissions";
import {
  createAdminUser,
  createUserSchema,
  listAdminUsers,
  toggleUserActive,
} from "@/modules/users/service";

const patchUserSchema = z.object({
  id: z.string().cuid(),
  isActive: z.boolean(),
});

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.USERS_MANAGE);
    return ok(await listAdminUsers());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.USERS_MANAGE);
    const input = createUserSchema.parse(await req.json());
    return created(await createAdminUser(input, actor));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.USERS_MANAGE);
    const { id, isActive } = patchUserSchema.parse(await req.json());
    return ok(await toggleUserActive(id, isActive, actor));
  } catch (err) {
    return handleApiError(err);
  }
}
