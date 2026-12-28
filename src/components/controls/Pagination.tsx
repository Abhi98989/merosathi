import Link from "next/link";
import { formatNumberForLocale, getUiStrings, Locale } from "@/lib/i18n";

export function Pagination({
  locale,
  basePath,
  currentPage,
  totalPages,
  extraQuery = "",
}: {
  locale: Locale;
  basePath: string;
  currentPage: number;
  totalPages: number;
  extraQuery?: string;
}) {
  if (totalPages <= 1) return null;
  const ui = getUiStrings(locale);

  const buildHref = (page: number) => {
    const sep = extraQuery ? `${extraQuery}&` : "";
    return `${basePath}?${sep}page=${page}`;
  };

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-3">
      {currentPage > 1 ? (
        <Link
          href={buildHref(currentPage - 1)}
          className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2 text-sm font-medium hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
        >
          ← {ui.previous}
        </Link>
      ) : (
        <span className="rounded-[var(--radius-md)] border border-[var(--color-border)] px-3.5 py-2 text-sm text-[var(--color-text-muted)] opacity-50">
          ← {ui.previous}
        </span>
      )}

      <span className="text-sm text-[var(--color-text-secondary)]">
        {ui.page} {formatNumberForLocale(currentPage, locale)} /{" "}
        {formatNumberForLocale(totalPages, locale)}
      </span>

      {currentPage < totalPages ? (
        <Link
          href={buildHref(currentPage + 1)}
          className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2 text-sm font-medium hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
        >
          {ui.next} →
        </Link>
      ) : (
        <span className="rounded-[var(--radius-md)] border border-[var(--color-border)] px-3.5 py-2 text-sm text-[var(--color-text-muted)] opacity-50">
          {ui.next} →
        </span>
      )}
    </nav>
  );
}
