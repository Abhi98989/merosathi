import { getUiStrings, Locale } from "@/lib/i18n";
import { ArticleCard, EditorialArticleCardData } from "./ArticleCard";

export function ArticleGrid({
  locale,
  articles,
  emptyMessage,
}: {
  locale: Locale;
  articles: EditorialArticleCardData[];
  emptyMessage?: string;
}) {
  const ui = getUiStrings(locale);

  if (articles.length === 0) {
    return (
      <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-text-muted)]">
        {emptyMessage ?? ui.noArticles}
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((article) => (
        <ArticleCard key={article.id} locale={locale} article={article} />
      ))}
    </div>
  );
}
