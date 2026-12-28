import { NextRequest } from "next/server";
import { getClientIp, handleApiError, ok, parsePagination } from "@/lib/http";
import { isValidLocale, localeToLanguage } from "@/lib/i18n";
import { assertRateLimit } from "@/lib/rate-limit";
import { listPublishedArticles, searchPublishedArticles } from "@/modules/articles/service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    assertRateLimit({
      key: `pub:articles:${getClientIp(req)}`,
      limit: 120,
      windowMs: 60 * 1000,
    });

    const { searchParams } = new URL(req.url);
    const langParam = searchParams.get("lang") || "ne";
    const locale = isValidLocale(langParam) ? langParam : "ne";
    const language = localeToLanguage(locale);
    const { page, limit } = parsePagination(searchParams, 12, 40);
    const query = searchParams.get("q")?.trim();

    if (query) {
      const { items, total } = await searchPublishedArticles({ language, query, page, limit });
      return ok(items, { page, limit, total, totalPages: Math.ceil(total / limit) });
    }

    const { items, total } = await listPublishedArticles({
      language,
      page,
      limit,
      categorySlug: searchParams.get("category") || undefined,
      tagSlug: searchParams.get("tag") || undefined,
      authorSlug: searchParams.get("author") || undefined,
      featuredOnly: searchParams.get("featured") === "1",
    });

    return ok(items, { page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    return handleApiError(err);
  }
}
