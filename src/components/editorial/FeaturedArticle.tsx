import Link from "next/link";
import { getUiStrings, Locale } from "@/lib/i18n";
import { ArticleMetadata } from "./ArticleMetadata";
import { EditorialArticleCardData } from "./ArticleCard";

export function FeaturedArticle({
  locale,
  article,
}: {
  locale: Locale;
  article: EditorialArticleCardData;
}) {
  const ui = getUiStrings(locale);

  return (
    <article className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="grid md:grid-cols-12">
        {article.imageUrl && (
          <Link
            href={`/${locale}/articles/${article.slug}`}
            className="block aspect-[16/10] overflow-hidden bg-[var(--color-surface)] md:col-span-6 md:aspect-auto"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.imageUrl}
              alt={article.imageAlt || article.title}
              className="h-full w-full object-cover"
            />
          </Link>
        )}

        <div
          className={`flex flex-col justify-center p-6 sm:p-8 ${
            article.imageUrl ? "md:col-span-6" : "md:col-span-12"
          }`}
        >
          <div className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-accent-foreground)]">
            {ui.featured}
          </div>

          <ArticleMetadata
            locale={locale}
            publishedAt={article.publishedAt}
            readingTimeMinutes={article.readingTimeMinutes}
            categoryName={article.categoryName}
          />

          <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-[var(--color-text-primary)] hover:text-[var(--color-primary)] sm:text-3xl">
            <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            {article.excerpt}
          </p>

          <div className="mt-6 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
            <Link
              href={`/${locale}/authors/${article.authorSlug}`}
              className="text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
            >
              {ui.byAuthor}: {article.authorName}
            </Link>
            <Link
              href={`/${locale}/articles/${article.slug}`}
              className="rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)]"
            >
              {ui.readMore}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
