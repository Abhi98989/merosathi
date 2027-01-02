import { ArticleStatus, Language, Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { estimateReadingTimeMinutes, sanitizeArticleHtml } from "@/lib/sanitize";
import { AuthenticatedUser, hasPermission, PERMISSIONS } from "@/modules/auth/permissions";
import { recordAuditLog } from "@/modules/audit-logs/service";
import { ArticleUpsertInput } from "./schema";
import { STATIC_ARTICLES } from "./static-fallback";
import { fetchCmsPublishedBySlug, fetchCmsPublishedList } from "./cms-public-bridge";

export interface YoutubeEmbedItem {
  videoId: string;
  titleNe?: string;
  titleEn?: string;
}

const articlePublicInclude = {
  category: { include: { translations: true } },
  author: { include: { avatarMedia: true } },
  featuredImage: true,
  translations: { include: { ogImage: true } },
  tags: { include: { tag: true } },
  gallery: { include: { media: true }, orderBy: { sortOrder: "asc" as const } },
};

function safeRevalidatePublic() {
  try {
    revalidatePath("/ne", "layout");
    revalidatePath("/en", "layout");
    revalidatePath("/sitemap.xml");
  } catch {
    // No-op in non-Next test execution contexts
  }
}

function assertStatusTransitionPermission(user: AuthenticatedUser, targetStatus: ArticleStatus) {
  if (
    (targetStatus === ArticleStatus.PUBLISHED || targetStatus === ArticleStatus.ARCHIVED) &&
    !hasPermission(user, PERMISSIONS.ARTICLE_PUBLISH)
  ) {
    throw new ForbiddenError("You do not have permission to publish or archive articles");
  }
}

export async function createArticle(input: ArticleUpsertInput, actor: AuthenticatedUser) {
  if (!hasPermission(actor, PERMISSIONS.ARTICLE_CREATE)) {
    throw new ForbiddenError("Missing permission to create articles");
  }
  assertStatusTransitionPermission(actor, input.status);

  if (input.isFeatured && !hasPermission(actor, PERMISSIONS.ARTICLE_FEATURE)) {
    throw new ForbiddenError("Missing permission to mark articles as featured");
  }

  const langs = new Set(input.translations.map((t) => t.language));
  if (langs.size !== input.translations.length) {
    throw new ValidationError("Duplicate language translations are not allowed");
  }

  const publishedAt =
    input.status === ArticleStatus.PUBLISHED
      ? input.publishedAt
        ? new Date(input.publishedAt)
        : new Date()
      : input.publishedAt
        ? new Date(input.publishedAt)
        : null;

  const created = await prisma.$transaction(async (tx) => {
    return tx.article.create({
      data: {
        status: input.status,
        isFeatured: input.isFeatured,
        featuredOrder: input.featuredOrder,
        categoryId: input.categoryId,
        authorId: input.authorId,
        featuredImageId: input.featuredImageId || null,
        youtubeEmbeds: input.youtubeEmbeds as unknown as Prisma.InputJsonValue,
        publishedAt,
        createdById: actor.id,
        updatedById: actor.id,
        translations: {
          create: input.translations.map((t) => {
            const cleanHtml = sanitizeArticleHtml(t.content);
            return {
              language: t.language,
              title: t.title,
              slug: t.slug,
              excerpt: t.excerpt,
              content: cleanHtml,
              seoTitle: t.seoTitle || null,
              seoDescription: t.seoDescription || null,
              ogImageId: t.ogImageId || null,
              canonicalUrl: t.canonicalUrl || null,
              readingTimeMinutes: estimateReadingTimeMinutes(cleanHtml),
            };
          }),
        },
        tags: {
          create: input.tagIds.map((tagId) => ({ tagId })),
        },
        gallery: {
          create: input.galleryMedia.map((g) => ({
            mediaId: g.mediaId,
            sortOrder: g.sortOrder,
            captionNe: g.captionNe || null,
            captionEn: g.captionEn || null,
          })),
        },
      },
      include: articlePublicInclude,
    });
  });

  await recordAuditLog({
    userId: actor.id,
    action: "article.create",
    entityType: "Article",
    entityId: created.id,
    metadata: { status: created.status, isFeatured: created.isFeatured },
  });

  safeRevalidatePublic();
  return created;
}

export async function updateArticle(
  articleId: string,
  input: ArticleUpsertInput,
  actor: AuthenticatedUser
) {
  if (!hasPermission(actor, PERMISSIONS.ARTICLE_EDIT)) {
    throw new ForbiddenError("Missing permission to edit articles");
  }

  const existing = await prisma.article.findUnique({ where: { id: articleId } });
  if (!existing) throw new NotFoundError("Article not found");

  assertStatusTransitionPermission(actor, input.status);

  if (
    input.isFeatured !== existing.isFeatured &&
    !hasPermission(actor, PERMISSIONS.ARTICLE_FEATURE)
  ) {
    throw new ForbiddenError("Missing permission to change featured status");
  }

  const publishedAt =
    input.status === ArticleStatus.PUBLISHED
      ? input.publishedAt
        ? new Date(input.publishedAt)
        : existing.publishedAt ?? new Date()
      : input.publishedAt
        ? new Date(input.publishedAt)
        : existing.publishedAt;

  const updated = await prisma.$transaction(async (tx) => {
    await tx.articleTag.deleteMany({ where: { articleId } });
    await tx.articleMedia.deleteMany({ where: { articleId } });

    const incomingLangs = input.translations.map((t) => t.language);
    await tx.articleTranslation.deleteMany({
      where: { articleId, language: { notIn: incomingLangs } },
    });

    for (const t of input.translations) {
      const cleanHtml = sanitizeArticleHtml(t.content);
      const readingTimeMinutes = estimateReadingTimeMinutes(cleanHtml);
      await tx.articleTranslation.upsert({
        where: { articleId_language: { articleId, language: t.language } },
        update: {
          title: t.title,
          slug: t.slug,
          excerpt: t.excerpt,
          content: cleanHtml,
          seoTitle: t.seoTitle || null,
          seoDescription: t.seoDescription || null,
          ogImageId: t.ogImageId || null,
          canonicalUrl: t.canonicalUrl || null,
          readingTimeMinutes,
        },
        create: {
          articleId,
          language: t.language,
          title: t.title,
          slug: t.slug,
          excerpt: t.excerpt,
          content: cleanHtml,
          seoTitle: t.seoTitle || null,
          seoDescription: t.seoDescription || null,
          ogImageId: t.ogImageId || null,
          canonicalUrl: t.canonicalUrl || null,
          readingTimeMinutes,
        },
      });
    }

    return tx.article.update({
      where: { id: articleId },
      data: {
        status: input.status,
        isFeatured: input.isFeatured,
        featuredOrder: input.featuredOrder,
        categoryId: input.categoryId,
        authorId: input.authorId,
        featuredImageId: input.featuredImageId || null,
        youtubeEmbeds: input.youtubeEmbeds as unknown as Prisma.InputJsonValue,
        publishedAt,
        updatedById: actor.id,
        tags: { create: input.tagIds.map((tagId) => ({ tagId })) },
        gallery: {
          create: input.galleryMedia.map((g) => ({
            mediaId: g.mediaId,
            sortOrder: g.sortOrder,
            captionNe: g.captionNe || null,
            captionEn: g.captionEn || null,
          })),
        },
      },
      include: articlePublicInclude,
    });
  });

  await recordAuditLog({
    userId: actor.id,
    action: "article.update",
    entityType: "Article",
    entityId: updated.id,
    metadata: { status: updated.status, isFeatured: updated.isFeatured },
  });

  safeRevalidatePublic();
  return updated;
}

export async function deleteArticle(articleId: string, actor: AuthenticatedUser) {
  if (!hasPermission(actor, PERMISSIONS.ARTICLE_DELETE)) {
    throw new ForbiddenError("Missing permission to delete articles");
  }
  await prisma.article.delete({ where: { id: articleId } });
  await recordAuditLog({
    userId: actor.id,
    action: "article.delete",
    entityType: "Article",
    entityId: articleId,
  });
  safeRevalidatePublic();
}

export async function listAdminArticles(params: {
  page: number;
  limit: number;
  status?: ArticleStatus;
  categoryId?: string;
  query?: string;
}) {
  if (!isDatabaseConfigured()) return { items: [], total: 0 };

  const where: Prisma.ArticleWhereInput = {
    ...(params.status ? { status: params.status } : {}),
    ...(params.categoryId ? { categoryId: params.categoryId } : {}),
    ...(params.query
      ? {
          translations: {
            some: {
              OR: [
                { title: { contains: params.query, mode: "insensitive" } },
                { slug: { contains: params.query, mode: "insensitive" } },
              ],
            },
          },
        }
      : {}),
  };

  const skip = (params.page - 1) * params.limit;
  const [items, total] = await Promise.all([
    prisma.article.findMany({
      where,
      include: articlePublicInclude,
      orderBy: [{ updatedAt: "desc" }],
      skip,
      take: params.limit,
    }),
    prisma.article.count({ where }),
  ]);

  return { items, total };
}

export async function getArticleById(id: string) {
  if (!isDatabaseConfigured()) return null;
  return prisma.article.findUnique({
    where: { id },
    include: articlePublicInclude,
  });
}

export async function listPublishedArticles(params: {
  language: Language;
  page: number;
  limit: number;
  categorySlug?: string;
  tagSlug?: string;
  authorSlug?: string;
  featuredOnly?: boolean;
}) {
  if (!isDatabaseConfigured()) {
    // 1. Fetch live published posts from Express + PostgreSQL CMS backend first
    const live = !params.authorSlug
      ? await fetchCmsPublishedList({
          language: params.language,
          page: params.page,
          limit: params.limit,
          categorySlug: params.categorySlug,
        })
      : null;

    if (live && live.items.length > 0) {
      return params.featuredOnly ? { items: [live.items[0]!], total: live.total } : live;
    }

    // 2. Fallback to curated static articles when CMS has no published posts yet
    const filtered = STATIC_ARTICLES.filter((a) => {
      if (!a.translations.some((t) => t.language === params.language)) return false;
      if (params.featuredOnly && !a.isFeatured) return false;
      if (
        params.categorySlug &&
        !a.category.translations.some(
          (t) => t.language === params.language && t.slug === params.categorySlug
        )
      ) {
        return false;
      }
      if (params.authorSlug && a.author.slug !== params.authorSlug) return false;
      return true;
    });
    const skip = (params.page - 1) * params.limit;
    return { items: filtered.slice(skip, skip + params.limit), total: filtered.length };
  }

  const where: Prisma.ArticleWhereInput = {
    status: ArticleStatus.PUBLISHED,
    translations: { some: { language: params.language } },
    ...(params.featuredOnly ? { isFeatured: true } : {}),
    ...(params.categorySlug
      ? {
          category: {
            translations: {
              some: { language: params.language, slug: params.categorySlug },
            },
          },
        }
      : {}),
    ...(params.tagSlug
      ? {
          tags: {
            some: {
              tag:
                params.language === Language.NE
                  ? { slugNe: params.tagSlug }
                  : { slugEn: params.tagSlug },
            },
          },
        }
      : {}),
    ...(params.authorSlug ? { author: { slug: params.authorSlug } } : {}),
  };

  const skip = (params.page - 1) * params.limit;
  const [items, total] = await Promise.all([
    prisma.article.findMany({
      where,
      include: articlePublicInclude,
      orderBy: params.featuredOnly
        ? [{ featuredOrder: "asc" }, { publishedAt: "desc" }]
        : [{ publishedAt: "desc" }],
      skip,
      take: params.limit,
    }),
    prisma.article.count({ where }),
  ]);

  return { items, total };
}

export async function getPublishedArticleBySlug(language: Language, slug: string) {
  if (!isDatabaseConfigured()) {
    const live = await fetchCmsPublishedBySlug(language, slug);
    if (live) return live;

    return (
      STATIC_ARTICLES.find((a) =>
        a.translations.some((t) => t.language === language && t.slug === slug)
      ) ?? null
    );
  }

  const translation = await prisma.articleTranslation.findUnique({
    where: { language_slug: { language, slug } },
    include: {
      article: { include: articlePublicInclude },
    },
  });

  if (!translation || translation.article.status !== ArticleStatus.PUBLISHED) {
    return null;
  }

  return translation.article;
}

export async function searchPublishedArticles(params: {
  language: Language;
  query: string;
  page: number;
  limit: number;
}) {
  if (!params.query.trim()) {
    return { items: [], total: 0 };
  }

  if (!isDatabaseConfigured()) {
    const live = await fetchCmsPublishedList({
      language: params.language,
      page: params.page,
      limit: params.limit,
      search: params.query.trim(),
    });
    if (live && live.items.length > 0) {
      return live;
    }

    const q = params.query.trim().toLowerCase();
    const filtered = STATIC_ARTICLES.filter((a) =>
      a.translations.some(
        (t) =>
          t.language === params.language &&
          (t.title.toLowerCase().includes(q) ||
            t.excerpt.toLowerCase().includes(q) ||
            t.content.toLowerCase().includes(q))
      )
    );
    const skip = (params.page - 1) * params.limit;
    return { items: filtered.slice(skip, skip + params.limit), total: filtered.length };
  }

  const q = params.query.trim();
  const where: Prisma.ArticleWhereInput = {
    status: ArticleStatus.PUBLISHED,
    translations: {
      some: {
        language: params.language,
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { excerpt: { contains: q, mode: "insensitive" } },
          { content: { contains: q, mode: "insensitive" } },
        ],
      },
    },
  };

  const skip = (params.page - 1) * params.limit;
  const [items, total] = await Promise.all([
    prisma.article.findMany({
      where,
      include: articlePublicInclude,
      orderBy: [{ publishedAt: "desc" }],
      skip,
      take: params.limit,
    }),
    prisma.article.count({ where }),
  ]);

  return { items, total };
}
