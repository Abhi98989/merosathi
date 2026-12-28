import Link from "next/link";
import { Locale } from "@/lib/i18n";
import { ArticleMetadata } from "./ArticleMetadata";

export interface EditorialArticleCardData {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  readingTimeMinutes: number;
  publishedAt?: Date | string | null;
  categoryName: string;
  categorySlug: string;
  authorName: string;
  authorSlug: string;
  imageUrl?: string | null;
  imageAlt?: string | null;
  isFeatured?: boolean;
}

export function ArticleCard({
  locale,
  article,
}: {
  locale: Locale;
  article: EditorialArticleCardData;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] transition-colors hover:border-[var(--color-primary)]">
      {article.imageUrl && (
        <Link
          href={`/${locale}/articles/${article.slug}`}
          className="block aspect-[16/9] overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-surface)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.imageUrl}
            alt={article.imageAlt || article.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>
      )}

      <div className="flex flex-1 flex-col p-4">
        <ArticleMetadata
          locale={locale}
          publishedAt={article.publishedAt}
          readingTimeMinutes={article.readingTimeMinutes}
          categoryName={article.categoryName}
        />

        <h3 className="mt-2.5 text-base font-bold leading-snug text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)]">
          <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
        </h3>

        <p className="mt-2 line-clamp-3 flex-1 text-sm text-[var(--color-text-secondary)]">
          {article.excerpt}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-muted)]">
          <Link
            href={`/${locale}/authors/${article.authorSlug}`}
            className="font-medium hover:text-[var(--color-primary)]"
          >
            {article.authorName}
          </Link>
          <Link
            href={`/${locale}/articles/${article.slug}`}
            className="font-semibold text-[var(--color-primary)] hover:underline"
          >
            {locale === "ne" ? "पढ्नुहोस् →" : "Read →"}
          </Link>
        </div>
      </div>
    </article>
  );
}
