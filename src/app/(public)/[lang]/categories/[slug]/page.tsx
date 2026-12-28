import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Language } from "@prisma/client";
import { getUiStrings, isValidLocale, localeToLanguage } from "@/lib/i18n";
import { getCategoryBySlug } from "@/modules/categories/service";
import { listPublishedArticles } from "@/modules/articles/service";
import { mapArticleToCard } from "@/modules/articles/mapper";
import { buildPageMetadata } from "@/modules/seo/service";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ArticleGrid } from "@/components/editorial/ArticleGrid";
import { Pagination } from "@/components/controls/Pagination";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) return {};
  const language = localeToLanguage(lang);
  const category = await getCategoryBySlug(language, slug);
  if (!category) return {};

  const tr = category.translations.find((t) => t.language === language);
  const neTr = category.translations.find((t) => t.language === Language.NE);
  const enTr = category.translations.find((t) => t.language === Language.EN);
  if (!tr) return {};

  return buildPageMetadata({
    locale: lang,
    title: tr.seoTitle || tr.name,
    description: tr.seoDescription || tr.description || tr.name,
    pathname: `/${lang}/categories/${tr.slug}`,
    alternates: {
      ...(neTr ? { ne: `/ne/categories/${neTr.slug}` } : {}),
      ...(enTr ? { en: `/en/categories/${enTr.slug}` } : {}),
    },
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string; slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) notFound();

  const language = localeToLanguage(lang);
  const ui = getUiStrings(lang);
  const category = await getCategoryBySlug(language, slug);
  if (!category) notFound();

  const tr = category.translations.find((t) => t.language === language);
  if (!tr) notFound();

  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);
  const limit = 12;

  const { items, total } = await listPublishedArticles({
    language,
    page,
    limit,
    categorySlug: slug,
  });

  const cards = items
    .map((a) => mapArticleToCard(a, lang))
    .filter((c): c is NonNullable<typeof c> => c !== null);

  return (
    <div className="mds-fade-in space-y-6">
      <Breadcrumbs
        items={[
          { label: ui.home, href: `/${lang}` },
          { label: tr.name },
        ]}
      />

      <header className="border-b-2 border-[var(--color-border)] pb-4">
        <h1 className="text-2xl font-bold sm:text-3xl">{tr.name}</h1>
        {tr.description && (
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">
            {tr.description}
          </p>
        )}
      </header>

      <ArticleGrid locale={lang} articles={cards} />

      <Pagination
        locale={lang}
        basePath={`/${lang}/categories/${slug}`}
        currentPage={page}
        totalPages={Math.ceil(total / limit)}
      />
    </div>
  );
}
