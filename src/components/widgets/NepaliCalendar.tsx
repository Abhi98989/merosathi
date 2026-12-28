"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PatroMonthView } from "@/modules/nepali-calendar/service";
import { formatNumberForLocale, Locale } from "@/lib/i18n";

const SHORT_WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_WEEKDAYS_NE = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];

export function NepaliCalendar({
  locale,
  initialView,
  compact = false,
}: {
  locale: Locale;
  initialView: PatroMonthView;
  compact?: boolean;
}) {
  const [view, setView] = useState<PatroMonthView>(initialView);
  const [loading, setLoading] = useState(false);

  async function navigateMonth(delta: number) {
    let nextMonth = view.bsMonth + delta;
    let nextYear = view.bsYear;
    if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    } else if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/v1/calendar?year=${nextYear}&month=${nextMonth}`);
      const json = await res.json();
      if (json.success) setView(json.data);
    } finally {
      setLoading(false);
    }
  }

  const weekdayHeaders = locale === "ne" ? SHORT_WEEKDAYS_NE : SHORT_WEEKDAYS_EN;

  return (
    <section className="flex h-full flex-col justify-between rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
      <div>
        <div className="mb-3 flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
          <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
            {locale === "ne"
              ? `नेपाली पात्रो - ${formatNumberForLocale(view.bsYear, "ne")}`
              : `Nepali Patro - ${view.bsYear} BS`}
          </h2>
          {compact && (
            <Link
              href={`/${locale}/patro`}
              className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
            >
              {locale === "ne" ? "पूरा पात्रो" : "Full Patro"}
            </Link>
          )}
        </div>

        {/* Today's date matching active language */}
        <div className="mb-3 text-xs">
          <div className="font-bold text-[var(--color-text-primary)]">
            {locale === "ne"
              ? `${view.today.bsFormattedNe}, ${view.today.weekdayNe}`
              : `${view.today.bsFormattedEn} (${view.today.adFormatted})`}
          </div>
        </div>

        {/* Month Navigator */}
        <div className="mb-2 flex items-center justify-between border-y border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1.5">
          <button
            type="button"
            onClick={() => navigateMonth(-1)}
            disabled={loading}
            aria-label="Previous month"
            className="mds-interactive mds-press p-0.5 hover:text-[var(--color-primary)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="text-xs font-bold text-[var(--color-text-primary)]">
            {locale === "ne"
              ? `${view.bsMonthNameNe} ${formatNumberForLocale(view.bsYear, "ne")}`
              : `${view.bsMonthNameEn} ${view.bsYear} BS`}
          </div>
          <button
            type="button"
            onClick={() => navigateMonth(1)}
            disabled={loading}
            aria-label="Next month"
            className="mds-interactive mds-press p-0.5 hover:text-[var(--color-primary)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Compact Calendar Grid — Today highlighted in Golden Yellow #f9ce03 */}
        <div
          key={`${view.bsYear}-${view.bsMonth}`}
          className="mds-fade-in grid grid-cols-7 border-l border-t border-[var(--color-border)] text-center text-[11px]"
        >
          {weekdayHeaders.map((w, idx) => (
            <div
              key={w}
              className={`border-b border-r border-[var(--color-border)] bg-[var(--color-surface)] py-1 font-semibold ${
                idx === 6 ? "text-[var(--color-danger)]" : "text-[var(--color-text-muted)]"
              }`}
            >
              {w}
            </div>
          ))}

          {Array.from({ length: view.leadingEmptyCells }).map((_, idx) => (
            <div
              key={`empty-${idx}`}
              className="border-b border-r border-[var(--color-border)] bg-[var(--color-surface)]/40 py-1.5"
            />
          ))}

          {view.days.map((day) => {
            const hasHoliday = day.isSaturday || day.events.some((e) => e.isPublicHoliday);
            return (
              <div
                key={day.bsDay}
                title={day.events.map((e) => (locale === "ne" ? e.titleNe : e.titleEn)).join(", ")}
                className={`relative border-b border-r border-[var(--color-border)] py-1.5 ${
                  day.isToday
                    ? "bg-[var(--color-accent)] font-extrabold text-[var(--color-accent-foreground)]"
                    : hasHoliday
                      ? "text-[var(--color-danger)]"
                      : "text-[var(--color-text-primary)]"
                }`}
              >
                <span className="leading-none">{formatNumberForLocale(day.bsDay, locale)}</span>
                {!compact && (
                  <div className="text-[9px] opacity-70">{day.adDay}</div>
                )}
                {day.events.length > 0 && !day.isToday && (
                  <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {view.events.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--color-text-secondary)]">
          {view.events.slice(0, 3).map((ev) => (
            <span key={ev.id}>
              <strong className="text-[var(--color-primary)]">
                {formatNumberForLocale(ev.bsDay, locale)}:
              </strong>{" "}
              {locale === "ne" ? ev.titleNe : ev.titleEn}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
