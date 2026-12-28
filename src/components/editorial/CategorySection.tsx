import Link from "next/link";
import { Locale } from "@/lib/i18n";
import { ArticleGrid } from "./ArticleGrid";
import { EditorialArticleCardData } from "./ArticleCard";

export function CategorySection({
  locale,
  title,
  categoryHref,
  articles,
}: {
  locale: Locale;
  title: string;
  categoryHref: string;
  articles: EditorialArticleCardData[];
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between border-b-2 border-[var(--color-border)] pb-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-5 w-1 bg-[var(--color-accent)]" />
          <h2 className="text-lg font-bold tracking-tight text-[var(--color-text-primary)]">
            {title}
          </h2>
        </div>
        <Link
          href={categoryHref}
          className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
        >
          {locale === "ne" ? "सबै हेर्नुहोस् →" : "View all →"}
        </Link>
      </div>
      <ArticleGrid locale={locale} articles={articles} />
    </section>
  );
}
