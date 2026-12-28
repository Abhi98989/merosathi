import { notFound } from "next/navigation";
import { getUiStrings, isValidLocale, localeToLanguage } from "@/lib/i18n";
import { searchPublishedArticles } from "@/modules/articles/service";
import { mapArticleToCard } from "@/modules/articles/mapper";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SearchBar } from "@/components/controls/SearchBar";
import { ArticleGrid } from "@/components/editorial/ArticleGrid";
import { Pagination } from "@/components/controls/Pagination";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) notFound();

  const ui = getUiStrings(lang);
  const sp = await searchParams;
  const query = sp.q?.trim() || "";
  const page = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);
  const limit = 12;

  const { items, total } = query
    ? await searchPublishedArticles({
        language: localeToLanguage(lang),
        query,
        page,
        limit,
      })
    : { items: [], total: 0 };

  const cards = items
    .map((a) => mapArticleToCard(a, lang))
    .filter((c): c is NonNullable<typeof c> => c !== null);

  return (
    <div className="mds-fade-in space-y-6">
      <Breadcrumbs
        items={[
          { label: ui.home, href: `/${lang}` },
          { label: ui.search },
        ]}
      />

      <div className="max-w-2xl space-y-3">
        <h1 className="text-2xl font-bold">{ui.search}</h1>
        <SearchBar locale={lang} placeholder={ui.searchPlaceholder} initialQuery={query} />
      </div>

      {query && (
        <div className="space-y-4">
          <p className="text-sm text-[var(--color-text-secondary)]">
            {lang === "ne"
              ? `"${query}" का लागि ${total} नतिजा फेला पर्यो।`
              : `Found ${total} result(s) for "${query}".`}
          </p>
          <ArticleGrid locale={lang} articles={cards} emptyMessage={ui.noResults} />
          <Pagination
            locale={lang}
            basePath={`/${lang}/search`}
            currentPage={page}
            totalPages={Math.ceil(total / limit)}
            extraQuery={`q=${encodeURIComponent(query)}`}
          />
        </div>
      )}
    </div>
  );
}
