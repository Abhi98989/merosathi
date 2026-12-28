"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import type { PatroMonthView } from "@/modules/nepali-calendar/service";
import { formatNumberForLocale, getUiStrings, Locale } from "@/lib/i18n";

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
  const ui = getUiStrings(locale);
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
    <section className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-[var(--color-primary)]" />
          <h2 className="text-sm font-bold text-[var(--color-text-primary)]">{ui.patro}</h2>
        </div>
        {compact && (
          <Link
            href={`/${locale}/patro`}
            className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
          >
            {locale === "ne" ? "पूरा पात्रो →" : "Full Patro →"}
          </Link>
        )}
      </div>

      {/* Today Banner */}
      <div className="mb-4 rounded-[var(--radius-sm)] border-l-4 border-[var(--color-accent)] bg-[var(--color-surface)] px-3 py-2.5">
        <div className="text-xs font-medium text-[var(--color-text-muted)]">{ui.todayPatro}</div>
        <div className="text-base font-bold text-[var(--color-primary)]">
          {locale === "ne"
            ? `${view.today.bsFormattedNe}, ${view.today.weekdayNe}`
            : `${view.today.bsFormattedEn} (${view.today.weekdayEn})`}
        </div>
        <div className="text-xs text-[var(--color-text-secondary)]">{view.today.adFormatted} AD</div>
      </div>

      {/* Month Navigator */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigateMonth(-1)}
          disabled={loading}
          aria-label="Previous month"
          className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--color-border)] hover:border-[var(--color-primary)]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="text-sm font-bold">
          {locale === "ne"
            ? `${view.bsMonthNameNe} ${formatNumberForLocale(view.bsYear, "ne")}`
            : `${view.bsMonthNameEn} ${view.bsYear} BS`}
        </div>
        <button
          type="button"
          onClick={() => navigateMonth(1)}
          disabled={loading}
          aria-label="Next month"
          className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--color-border)] hover:border-[var(--color-primary)]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Calendar Grid */}
      <div
        key={`${view.bsYear}-${view.bsMonth}`}
        className="mds-fade-in grid grid-cols-7 gap-1 text-center text-xs"
      >
        {weekdayHeaders.map((w, idx) => (
          <div
            key={w}
            className={`py-1 font-semibold ${
              idx === 6 ? "text-[var(--color-danger)]" : "text-[var(--color-text-muted)]"
            }`}
          >
            {w}
          </div>
        ))}

        {Array.from({ length: view.leadingEmptyCells }).map((_, idx) => (
          <div key={`empty-${idx}`} />
        ))}

        {view.days.map((day) => {
          const hasHoliday = day.isSaturday || day.events.some((e) => e.isPublicHoliday);
          return (
            <div
              key={day.bsDay}
              title={day.events.map((e) => (locale === "ne" ? e.titleNe : e.titleEn)).join(", ")}
              className={`flex flex-col items-center justify-center rounded-[var(--radius-sm)] border py-1.5 ${
                day.isToday
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)] font-bold"
                  : hasHoliday
                    ? "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-danger)]"
                    : "border-[var(--color-border)] bg-[var(--color-bg)]"
              }`}
            >
              <span className="leading-none">{formatNumberForLocale(day.bsDay, locale)}</span>
              {!compact && (
                <span className="mt-0.5 text-[10px] opacity-75">
                  {day.adDay} {day.adMonthShort}
                </span>
              )}
              {day.events.length > 0 && (
                <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
              )}
            </div>
          );
        })}
      </div>

      {/* Month Events */}
      {view.events.length > 0 && (
        <div className="mt-4 border-t border-[var(--color-border)] pt-3">
          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
            {ui.upcomingEvents}
          </div>
          <ul className="space-y-1.5 text-xs">
            {view.events.map((ev) => (
              <li key={ev.id} className="flex items-start justify-between gap-2">
                <span className={ev.isPublicHoliday ? "font-semibold text-[var(--color-danger)]" : ""}>
                  {locale === "ne" ? ev.titleNe : ev.titleEn}
                </span>
                <span className="shrink-0 font-mono text-[var(--color-text-muted)]">
                  {formatNumberForLocale(ev.bsDay, locale)}{" "}
                  {locale === "ne" ? view.bsMonthNameNe : view.bsMonthNameEn}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
