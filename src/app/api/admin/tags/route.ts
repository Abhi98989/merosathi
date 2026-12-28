import { NextRequest } from "next/server";
import { created, handleApiError, ok } from "@/lib/http";
import { ValidationError } from "@/lib/errors";
import { requirePermission } from "@/modules/auth/guards";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { createTag, deleteTag, listTags, tagUpsertSchema } from "@/modules/tags/service";

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.TAG_MANAGE);
    return ok(await listTags());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.TAG_MANAGE);
    const input = tagUpsertSchema.parse(await req.json());
    return created(await createTag(input, actor));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.TAG_MANAGE);
    const id = new URL(req.url).searchParams.get("id") || "";
    if (!id) throw new ValidationError("Tag id is required");
    await deleteTag(id, actor);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
