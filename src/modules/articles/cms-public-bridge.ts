import { ArticleStatus, Language } from "@prisma/client";
import { ApiConfig } from "@/config/api-endpoints";
import { estimateReadingTimeMinutes } from "@/lib/sanitize";
import { STATIC_ARTICLES, STATIC_AUTHORS, STATIC_CATEGORIES } from "./static-fallback";

type PublicArticleShape = (typeof STATIC_ARTICLES)[number];

interface ExpressPublicPostItem {
  id: string;
  status: string;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  category: { id: string; name: string; slug: string };
  author: { id: string; name: string };
  featured_image: { id: string; url: string } | null;
  translation: {
    language_code: "en" | "ne";
    title: string;
    slug: string;
    excerpt: string | null;
    content?: string | null;
    meta_title: string | null;
    meta_description: string | null;
  } | null;
  alternates?: Array<{ language_code: "en" | "ne"; slug: string; title: string }>;
  media?: Array<{
    id: string;
    media_id: string;
    display_order: number;
    file_name: string;
    file_url: string;
    media_type: "image" | "video";
    mime_type: string;
  }>;
}

const NE_TO_EN_CATEGORY_SLUG: Record<string, string> = {
  siksha: "education",
  yatra: "travel",
  swasthya: "health",
  paryatan: "tourism",
  "nepal-jankari": "nepal-info",
};

function toExpressLang(language: Language): "en" | "ne" {
  return language === Language.NE ? "ne" : "en";
}

function toPrismaLang(code: "en" | "ne"): Language {
  return code === "ne" ? Language.NE : Language.EN;
}

function normalizeCategorySlugForExpress(slug?: string): string | undefined {
  if (!slug) return undefined;
  return NE_TO_EN_CATEGORY_SLUG[slug] ?? slug;
}

function mapExpressPostToArticleShape(item: ExpressPublicPostItem): PublicArticleShape | null {
  if (!item.translation) return null;

  const pubDate = item.published_at ? new Date(item.published_at) : new Date(item.created_at);
  const createdAt = new Date(item.created_at);
  const updatedAt = new Date(item.updated_at);

  const matchedStaticCat =
    STATIC_CATEGORIES.find((c) =>
      c.translations.some((t) => t.slug === item.category.slug)
    ) ?? null;

  const category = matchedStaticCat
    ? { ...matchedStaticCat, id: item.category.id }
    : {
        id: item.category.id,
        parentId: null,
        sortOrder: 99,
        isActive: true,
        createdAt,
        updatedAt,
        _count: { articles: 1 },
        translations: [
          {
            id: `${item.category.id}-en`,
            categoryId: item.category.id,
            language: Language.EN,
            name: item.category.name,
            slug: item.category.slug,
            description: null,
            seoTitle: null,
            seoDescription: null,
            createdAt,
            updatedAt,
          },
          {
            id: `${item.category.id}-ne`,
            categoryId: item.category.id,
            language: Language.NE,
            name: item.category.name,
            slug: item.category.slug,
            description: null,
            seoTitle: null,
            seoDescription: null,
            createdAt,
            updatedAt,
          },
        ],
      };

  const baseAuthor = STATIC_AUTHORS[0]!;
  const authorSlug = item.author.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "editorial-desk";

  const author = {
    ...baseAuthor,
    id: item.author.id,
    slug: authorSlug,
    nameEn: item.author.name,
    nameNe: item.author.name,
  };

  const featuredImage = item.featured_image
    ? {
        id: item.featured_image.id,
        filename: item.featured_image.id,
        originalName: item.translation.title,
        mimeType: "image/jpeg",
        sizeBytes: 0,
        width: 1200,
        height: 675,
        storageKey: item.featured_image.id,
        url: item.featured_image.url,
        altNe: item.translation.title,
        altEn: item.translation.title,
        captionNe: null,
        captionEn: null,
        uploadedById: null,
        createdAt,
      }
    : null;

  const activeContent = item.translation.content ?? "";
  const translations = [
    {
      id: `${item.id}-${item.translation.language_code}`,
      articleId: item.id,
      language: toPrismaLang(item.translation.language_code),
      title: item.translation.title,
      slug: item.translation.slug,
      excerpt: item.translation.excerpt ?? "",
      content: activeContent,
      seoTitle: item.translation.meta_title,
      seoDescription: item.translation.meta_description,
      ogImageId: null,
      ogImage: null,
      canonicalUrl: null,
      readingTimeMinutes: estimateReadingTimeMinutes(activeContent || item.translation.excerpt || ""),
      createdAt,
      updatedAt,
    },
    ...(item.alternates ?? []).map((alt) => ({
      id: `${item.id}-${alt.language_code}`,
      articleId: item.id,
      language: toPrismaLang(alt.language_code),
      title: alt.title,
      slug: alt.slug,
      excerpt: "",
      content: "",
      seoTitle: null,
      seoDescription: null,
      ogImageId: null,
      ogImage: null,
      canonicalUrl: null,
      readingTimeMinutes: 3,
      createdAt,
      updatedAt,
    })),
  ];

  const gallery = (item.media ?? [])
    .filter((m) => m.media_type === "image")
    .map((m) => ({
      id: m.id,
      articleId: item.id,
      mediaId: m.media_id,
      sortOrder: m.display_order,
      captionNe: null,
      captionEn: null,
      media: {
        id: m.media_id,
        filename: m.file_name,
        originalName: m.file_name,
        mimeType: m.mime_type,
        sizeBytes: 0,
        width: 1200,
        height: 675,
        storageKey: m.file_name,
        url: m.file_url,
        altNe: m.file_name,
        altEn: m.file_name,
        captionNe: null,
        captionEn: null,
        uploadedById: null,
        createdAt,
      },
    }));

  return {
    id: item.id,
    status: ArticleStatus.PUBLISHED,
    isFeatured: false,
    featuredOrder: 0,
    categoryId: item.category.id,
    category,
    authorId: item.author.id,
    author,
    featuredImageId: item.featured_image?.id ?? null,
    featuredImage,
    youtubeEmbeds: [],
    publishedAt: pubDate,
    createdById: item.author.id,
    updatedById: item.author.id,
    createdAt,
    updatedAt,
    tags: [],
    gallery,
    translations,
  } as unknown as PublicArticleShape;
}

export async function fetchCmsPublishedList(params: {
  language: Language;
  page: number;
  limit: number;
  categorySlug?: string;
  search?: string;
}): Promise<{ items: PublicArticleShape[]; total: number } | null> {
  try {
    const path = ApiConfig.withQuery(ApiConfig.POSTS.PUBLIC_BASE, {
      lang: toExpressLang(params.language),
      page: params.page,
      limit: Math.min(params.limit, 50),
      category: normalizeCategorySlugForExpress(params.categorySlug),
      search: params.search,
    });
    const res = await fetch(ApiConfig.url(path), {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json?.success || !Array.isArray(json.data)) return null;

    const items = (json.data as ExpressPublicPostItem[])
      .map(mapExpressPostToArticleShape)
      .filter((x): x is PublicArticleShape => x !== null);
    const total = Number(json.pagination?.total ?? items.length);
    return { items, total };
  } catch {
    return null;
  }
}

export async function fetchCmsPublishedBySlug(
  language: Language,
  slug: string
): Promise<PublicArticleShape | null> {
  try {
    const path = ApiConfig.withQuery(ApiConfig.POSTS.PUBLIC_BY_SLUG(slug), {
      lang: toExpressLang(language),
    });
    const res = await fetch(ApiConfig.url(path), {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json?.success || !json.data) return null;
    return mapExpressPostToArticleShape(json.data as ExpressPublicPostItem);
  } catch {
    return null;
  }
}
