import { ArticleStatus } from "@prisma/client";
import { NextRequest } from "next/server";
import { created, handleApiError, ok, parsePagination } from "@/lib/http";
import { requireAnyPermission, requirePermission } from "@/modules/auth/guards";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { articleUpsertSchema } from "@/modules/articles/schema";
import { createArticle, listAdminArticles } from "@/modules/articles/service";

export async function GET(req: NextRequest) {
  try {
    await requireAnyPermission([PERMISSIONS.ARTICLE_CREATE, PERMISSIONS.ARTICLE_EDIT]);
    const { searchParams } = new URL(req.url);
    const { page, limit } = parsePagination(searchParams, 20, 100);
    const statusParam = searchParams.get("status") as ArticleStatus | null;
    const status =
      statusParam && Object.values(ArticleStatus).includes(statusParam) ? statusParam : undefined;

    const { items, total } = await listAdminArticles({
      page,
      limit,
      status,
      categoryId: searchParams.get("categoryId") || undefined,
      query: searchParams.get("q") || undefined,
    });

    return ok(items, { page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.ARTICLE_CREATE);
    const body = await req.json();
    const input = articleUpsertSchema.parse(body);
    const article = await createArticle(input, actor);
    return created(article);
  } catch (err) {
    return handleApiError(err);
  }
}
