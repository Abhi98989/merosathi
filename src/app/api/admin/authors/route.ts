import { NextRequest } from "next/server";
import { created, handleApiError, ok } from "@/lib/http";
import { ValidationError } from "@/lib/errors";
import { requirePermission } from "@/modules/auth/guards";
import { PERMISSIONS } from "@/modules/auth/permissions";
import {
  authorUpsertSchema,
  createAuthor,
  deleteAuthor,
  listAuthors,
} from "@/modules/authors/service";

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.AUTHOR_MANAGE);
    return ok(await listAuthors(false));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.AUTHOR_MANAGE);
    const input = authorUpsertSchema.parse(await req.json());
    return created(await createAuthor(input, actor));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.AUTHOR_MANAGE);
    const id = new URL(req.url).searchParams.get("id") || "";
    if (!id) throw new ValidationError("Author id is required");
    await deleteAuthor(id, actor);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
