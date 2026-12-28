import { NextRequest } from "next/server";
import { created, handleApiError, ok } from "@/lib/http";
import { ValidationError } from "@/lib/errors";
import { requirePermission } from "@/modules/auth/guards";
import { PERMISSIONS } from "@/modules/auth/permissions";
import {
  categoryUpsertSchema,
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from "@/modules/categories/service";

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.CATEGORY_MANAGE);
    const categories = await listCategories(false);
    return ok(categories);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.CATEGORY_MANAGE);
    const body = await req.json();
    const input = categoryUpsertSchema.parse(body);
    const category = await createCategory(input, actor);
    return created(category);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.CATEGORY_MANAGE);
    const body = await req.json();
    const id = typeof body?.id === "string" ? body.id : "";
    if (!id) throw new ValidationError("Category id is required");
    const input = categoryUpsertSchema.parse(body);
    const updated = await updateCategory(id, input, actor);
    return ok(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.CATEGORY_MANAGE);
    const id = new URL(req.url).searchParams.get("id") || "";
    if (!id) throw new ValidationError("Category id is required");
    await deleteCategory(id, actor);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
