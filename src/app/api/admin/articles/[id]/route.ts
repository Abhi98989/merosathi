import { NextRequest } from "next/server";
import { NotFoundError } from "@/lib/errors";
import { handleApiError, ok } from "@/lib/http";
import { requirePermission } from "@/modules/auth/guards";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { articleUpsertSchema } from "@/modules/articles/schema";
import { deleteArticle, getArticleById, updateArticle } from "@/modules/articles/service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission(PERMISSIONS.ARTICLE_EDIT);
    const { id } = await context.params;
    const article = await getArticleById(id);
    if (!article) throw new NotFoundError("Article not found");
    return ok(article);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requirePermission(PERMISSIONS.ARTICLE_EDIT);
    const { id } = await context.params;
    const body = await req.json();
    const input = articleUpsertSchema.parse(body);
    const updated = await updateArticle(id, input, actor);
    return ok(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requirePermission(PERMISSIONS.ARTICLE_DELETE);
    const { id } = await context.params;
    await deleteArticle(id, actor);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
