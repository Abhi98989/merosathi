import { Calendar, Clock } from "lucide-react";
import { formatNumberForLocale, getUiStrings, Locale } from "@/lib/i18n";

export function ArticleMetadata({
  locale,
  publishedAt,
  readingTimeMinutes,
  categoryName,
}: {
  locale: Locale;
  publishedAt?: Date | string | null;
  readingTimeMinutes: number;
  categoryName?: string;
}) {
  const ui = getUiStrings(locale);
  const formattedDate = publishedAt
    ? new Date(publishedAt).toLocaleDateString(locale === "ne" ? "ne-NP" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-text-muted)]">
      {categoryName && (
        <span className="inline-flex items-center rounded-[var(--radius-sm)] bg-[var(--color-primary-subtle)] px-2 py-0.5 font-semibold text-[var(--color-primary)]">
          {categoryName}
        </span>
      )}
      {formattedDate && (
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" />
          <time dateTime={new Date(publishedAt!).toISOString()}>{formattedDate}</time>
        </span>
      )}
      <span className="inline-flex items-center gap-1">
        <Clock className="h-3.5 w-3.5" />
        {formatNumberForLocale(readingTimeMinutes, locale)} {ui.readingTime}
      </span>
    </div>
  );
}
