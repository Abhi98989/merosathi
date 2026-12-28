import { Language } from "@prisma/client";
import { EditorialArticleCardData } from "@/components/editorial/ArticleCard";
import { Locale, localeToLanguage } from "@/lib/i18n";

interface RawArticle {
  id: string;
  isFeatured: boolean;
  publishedAt: Date | null;
  featuredImage: { url: string; altTextNe: string | null; altTextEn: string | null } | null;
  author: { slug: string; nameNe: string; nameEn: string };
  category: {
    translations: Array<{ language: Language; name: string; slug: string }>;
  };
  translations: Array<{
    language: Language;
    title: string;
    slug: string;
    excerpt: string;
    readingTimeMinutes: number;
  }>;
}

export function mapArticleToCard(article: RawArticle, locale: Locale): EditorialArticleCardData | null {
  const lang = localeToLanguage(locale);
  const tr = article.translations.find((t) => t.language === lang);
  if (!tr) return null;

  const catTr =
    article.category.translations.find((t) => t.language === lang) ??
    article.category.translations[0];

  return {
    id: article.id,
    slug: tr.slug,
    title: tr.title,
    excerpt: tr.excerpt,
    readingTimeMinutes: tr.readingTimeMinutes,
    publishedAt: article.publishedAt,
    categoryName: catTr?.name ?? "",
    categorySlug: catTr?.slug ?? "",
    authorName: locale === "ne" ? article.author.nameNe : article.author.nameEn,
    authorSlug: article.author.slug,
    imageUrl: article.featuredImage?.url ?? null,
    imageAlt:
      locale === "ne"
        ? article.featuredImage?.altTextNe || tr.title
        : article.featuredImage?.altTextEn || tr.title,
    isFeatured: article.isFeatured,
  };
}
