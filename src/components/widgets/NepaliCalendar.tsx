"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Sparkles, Sun, Moon, Building2 } from "lucide-react";
import type { PatroMonthCell, PatroMonthView } from "@/modules/nepali-calendar/service";
import { formatNumberForLocale, Locale } from "@/lib/i18n";

const SHORT_WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_WEEKDAYS_NE = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];

const SAIT_LABELS = {
  bibaha: { ne: "विवाह", en: "Bibaha (Marriage)" },
  bratabandha: { ne: "व्रतबन्ध", en: "Bratabandha" },
  pasni: { ne: "पास्नी", en: "Pasni" },
  grihaPravesh: { ne: "गृह प्रवेश", en: "Griha Pravesh" },
} as const;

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
  const [selectedDay, setSelectedDay] = useState<number>(
    initialView.days.find((d) => d.isToday)?.bsDay ?? 1
  );
  const [eventFilter, setEventFilter] = useState<"ALL" | "OFFICIAL" | "UNOFFICIAL">("ALL");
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
      if (json.success) {
        setView(json.data);
        const todayCell = (json.data as PatroMonthView).days.find((d) => d.isToday);
        setSelectedDay(todayCell?.bsDay ?? 1);
      }
    } finally {
      setLoading(false);
    }
  }

  const weekdayHeaders = locale === "ne" ? SHORT_WEEKDAYS_NE : SHORT_WEEKDAYS_EN;
  const activeCell: PatroMonthCell | undefined =
    view.days.find((d) => d.bsDay === selectedDay) ?? view.days[0];

  const filteredEvents = view.events.filter((ev) => {
    if (eventFilter === "OFFICIAL") return ev.isPublicHoliday || ev.holidayScope === "OFFICIAL_GOVT";
    if (eventFilter === "UNOFFICIAL")
      return !ev.isPublicHoliday && ev.holidayScope !== "OFFICIAL_GOVT";
    return true;
  });

  // Compact Homepage Widget
  if (compact) {
    return (
      <section className="flex h-full flex-col justify-between rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
        <div>
          <div className="mb-3 flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
            <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
              {locale === "ne"
                ? `नेपाली पात्रो - ${formatNumberForLocale(view.bsYear, "ne")}`
                : `Nepali Patro - ${view.bsYear} BS`}
            </h2>
            <Link
              href={`/${locale}/patro`}
              className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
            >
              {locale === "ne" ? "पूरा पात्रो" : "Full Patro"}
            </Link>
          </div>

          {/* Selected Day Panchanga Summary */}
          {activeCell && (
            <div className="mb-3 flex items-start justify-between gap-2 rounded-[var(--radius-sm)] bg-[var(--color-surface)] px-3 py-2 text-xs">
              <div>
                <div className="font-bold text-[var(--color-text-primary)]">
                  {locale === "ne"
                    ? `${formatNumberForLocale(view.bsYear, "ne")} ${view.bsMonthNameNe} ${formatNumberForLocale(activeCell.bsDay, "ne")}`
                    : `${view.bsMonthNameEn} ${activeCell.bsDay}, ${view.bsYear} BS`}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--color-text-secondary)]">
                  {locale === "ne"
                    ? `${activeCell.panchanga.pakshaNe} · ${activeCell.panchanga.tithiNe} · ${activeCell.panchanga.chandraRashiNe} राशि`
                    : `${activeCell.panchanga.pakshaEn} · ${activeCell.panchanga.tithiEn} · ${activeCell.panchanga.chandraRashiEn}`}
                </div>
              </div>
              <span className="shrink-0 rounded-[var(--radius-sm)] bg-[var(--color-accent-subtle)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--color-accent-foreground)]">
                {locale === "ne" ? activeCell.panchanga.grahaNe : activeCell.panchanga.grahaEn}
              </span>
            </div>
          )}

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

          {/* Calendar Grid */}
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
              const isOfficial = day.isSaturday || day.events.some((e) => e.isPublicHoliday);
              const isSelected = day.bsDay === selectedDay;
              return (
                <button
                  key={day.bsDay}
                  type="button"
                  onClick={() => setSelectedDay(day.bsDay)}
                  title={day.events.map((e) => (locale === "ne" ? e.titleNe : e.titleEn)).join(", ")}
                  className={`mds-interactive relative border-b border-r border-[var(--color-border)] py-1.5 ${
                    day.isToday
                      ? "bg-[var(--color-accent)] font-extrabold text-[var(--color-accent-foreground)]"
                      : isSelected
                        ? "bg-[var(--color-primary)] font-bold text-white"
                        : isOfficial
                          ? "text-[var(--color-danger)] hover:bg-[var(--color-surface)]"
                          : "text-[var(--color-text-primary)] hover:bg-[var(--color-surface)]"
                  }`}
                >
                  <span className="leading-none">{formatNumberForLocale(day.bsDay, locale)}</span>
                  {day.events.length > 0 && !day.isToday && !isSelected && (
                    <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Upcoming Month Highlights */}
        {view.events.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-[var(--color-border)] pt-2.5 text-[11px] text-[var(--color-text-secondary)]">
            {view.events.slice(0, 3).map((ev) => (
              <span key={ev.id}>
                <strong className={ev.isPublicHoliday ? "text-[var(--color-danger)]" : "text-[var(--color-primary)]"}>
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

  // Full Luxury Patro Experience (/ne/patro & /en/patro)
  return (
    <div className="space-y-6">
      {/* Luxury Selected-Day Panchanga Banner */}
      {activeCell && (
        <section className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[#0b1f54] text-white">
          <div className="h-1 w-full bg-[var(--color-accent)]" />
          <div className="grid gap-5 p-6 md:grid-cols-12 md:items-center">
            <div className="space-y-1 md:col-span-5">
              <div className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-2.5 py-0.5 text-[11px] font-extrabold text-[#010f4e]">
                {activeCell.isToday
                  ? locale === "ne"
                    ? "आजको पञ्चाङ्ग"
                    : "TODAY'S PANCHANGA"
                  : locale === "ne"
                    ? "चयन गरिएको मिति"
                    : "SELECTED DATE"}
              </div>
              <div className="pt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {locale === "ne"
                  ? `${formatNumberForLocale(view.bsYear, "ne")} ${view.bsMonthNameNe} ${formatNumberForLocale(activeCell.bsDay, "ne")}`
                  : `${view.bsMonthNameEn} ${activeCell.bsDay}, ${view.bsYear} BS`}
              </div>
              <div className="text-xs text-slate-300">
                {activeCell.adDateIso} AD ·{" "}
                {locale === "ne"
                  ? activeCell.panchanga.pakshaNe
                  : activeCell.panchanga.pakshaEn}{" "}
                ·{" "}
                {locale === "ne" ? activeCell.panchanga.tithiNe : activeCell.panchanga.tithiEn}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 md:col-span-7">
              <div className="rounded-[var(--radius-sm)] bg-white/10 p-3">
                <div className="flex items-center gap-1 text-[10px] uppercase text-slate-300">
                  <Moon className="h-3 w-3 text-[var(--color-accent)]" />
                  {locale === "ne" ? "पक्ष र तिथि" : "Paksha & Tithi"}
                </div>
                <div className="mt-1 font-bold text-white">
                  {locale === "ne" ? activeCell.panchanga.pakshaNe : activeCell.panchanga.pakshaEn}
                </div>
                <div className="text-[11px] text-[var(--color-accent)]">
                  {locale === "ne" ? activeCell.panchanga.tithiNe : activeCell.panchanga.tithiEn}
                </div>
              </div>

              <div className="rounded-[var(--radius-sm)] bg-white/10 p-3">
                <div className="flex items-center gap-1 text-[10px] uppercase text-slate-300">
                  <Sparkles className="h-3 w-3 text-[var(--color-accent)]" />
                  {locale === "ne" ? "ग्रह र राशि" : "Graha & Rashi"}
                </div>
                <div className="mt-1 font-bold text-white">
                  {locale === "ne" ? activeCell.panchanga.grahaNe : activeCell.panchanga.grahaEn}
                </div>
                <div className="text-[11px] text-slate-300">
                  {locale === "ne"
                    ? `चन्द्र: ${activeCell.panchanga.chandraRashiNe}`
                    : `Moon: ${activeCell.panchanga.chandraRashiEn}`}
                </div>
              </div>

              <div className="rounded-[var(--radius-sm)] bg-white/10 p-3">
                <div className="flex items-center gap-1 text-[10px] uppercase text-slate-300">
                  <Sun className="h-3 w-3 text-[var(--color-accent)]" />
                  {locale === "ne" ? "सूर्य राशि" : "Surya Rashi"}
                </div>
                <div className="mt-1 font-bold text-white">
                  {locale === "ne"
                    ? activeCell.panchanga.suryaRashiNe
                    : activeCell.panchanga.suryaRashiEn}
                </div>
                <div className="text-[11px] text-slate-300">
                  {activeCell.panchanga.sunrise} / {activeCell.panchanga.sunset}
                </div>
              </div>

              <div className="rounded-[var(--radius-sm)] bg-white/10 p-3">
                <div className="text-[10px] uppercase text-slate-300">
                  {locale === "ne" ? "आजको साइत" : "Day Sait"}
                </div>
                <div className="mt-1 font-bold text-[var(--color-accent)]">
                  {activeCell.saitTags.length > 0
                    ? activeCell.saitTags
                        .map((k) => SAIT_LABELS[k as keyof typeof SAIT_LABELS]?.[locale] ?? k)
                        .join(", ")
                    : locale === "ne"
                      ? "सामान्य दिन"
                      : "Regular Day"}
                </div>
              </div>
            </div>
          </div>

          {activeCell.events.length > 0 && (
            <div className="border-t border-white/10 bg-black/15 px-6 py-3 text-xs">
              {activeCell.events.map((ev) => (
                <div key={ev.id} className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      ev.isPublicHoliday
                        ? "bg-red-500/90 text-white"
                        : "bg-[var(--color-accent)] text-[#010f4e]"
                    }`}
                  >
                    {ev.isPublicHoliday
                      ? locale === "ne"
                        ? "सरकारी बिदा"
                        : "OFFICIAL HOLIDAY"
                      : locale === "ne"
                        ? "पर्व / सामुदायिक"
                        : "OBSERVANCE"}
                  </span>
                  <span className="font-semibold text-white">
                    {locale === "ne" ? ev.titleNe : ev.titleEn}
                  </span>
                  {(ev.descriptionNe || ev.descriptionEn) && (
                    <span className="text-slate-300">
                      — {locale === "ne" ? ev.descriptionNe : ev.descriptionEn}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Main 12-Column Grid: Calendar (7) + Holidays & Shubha Sait (5) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Full Month Calendar */}
        <section className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigateMonth(-1)}
              disabled={loading}
              aria-label="Previous month"
              className="mds-interactive mds-press inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="text-center">
              <div className="text-lg font-extrabold text-[var(--color-text-primary)]">
                {locale === "ne"
                  ? `${view.bsMonthNameNe} ${formatNumberForLocale(view.bsYear, "ne")}`
                  : `${view.bsMonthNameEn} ${view.bsYear} BS`}
              </div>
              <div className="text-xs text-[var(--color-text-muted)]">
                {locale === "ne"
                  ? "विवरण हेर्न कुनै पनि मितिमा क्लिक गर्नुहोस्"
                  : "Click any date to inspect Panchanga, holidays & Sait"}
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigateMonth(1)}
              disabled={loading}
              aria-label="Next month"
              className="mds-interactive mds-press inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div
            key={`${view.bsYear}-${view.bsMonth}`}
            className="mds-fade-in grid grid-cols-7 border-l border-t border-[var(--color-border)] text-center"
          >
            {weekdayHeaders.map((w, idx) => (
              <div
                key={w}
                className={`border-b border-r border-[var(--color-border)] bg-[var(--color-surface)] py-2 text-xs font-bold ${
                  idx === 6 ? "text-[var(--color-danger)]" : "text-[var(--color-text-secondary)]"
                }`}
              >
                {w}
              </div>
            ))}

            {Array.from({ length: view.leadingEmptyCells }).map((_, idx) => (
              <div
                key={`empty-${idx}`}
                className="min-h-16 border-b border-r border-[var(--color-border)] bg-[var(--color-surface)]/40"
              />
            ))}

            {view.days.map((day) => {
              const isOfficial = day.isSaturday || day.events.some((e) => e.isPublicHoliday);
              const isSelected = day.bsDay === selectedDay;
              return (
                <button
                  key={day.bsDay}
                  type="button"
                  onClick={() => setSelectedDay(day.bsDay)}
                  className={`mds-interactive relative flex min-h-16 flex-col items-center justify-center border-b border-r border-[var(--color-border)] p-1.5 ${
                    day.isToday
                      ? "bg-[var(--color-accent)] text-[var(--color-accent-foreground)]"
                      : isSelected
                        ? "bg-[var(--color-primary)] text-white"
                        : isOfficial
                          ? "bg-[var(--color-danger-subtle)]/40 text-[var(--color-danger)] hover:bg-[var(--color-surface)]"
                          : "bg-[var(--color-bg)] text-[var(--color-text-primary)] hover:bg-[var(--color-surface)]"
                  }`}
                >
                  <span className="text-sm font-bold leading-none">
                    {formatNumberForLocale(day.bsDay, locale)}
                  </span>
                  <span className="mt-1 text-[10px] opacity-75">
                    {day.adDay} {day.adMonthShort}
                  </span>
                  <div className="mt-1 flex items-center gap-1">
                    {day.events.length > 0 && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          day.isToday || isSelected ? "bg-current" : "bg-[var(--color-danger)]"
                        }`}
                      />
                    )}
                    {day.saitTags.length > 0 && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          day.isToday ? "bg-[#010f4e]" : "bg-[var(--color-accent)]"
                        }`}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[var(--color-text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
              {locale === "ne" ? "आज / शुभ साइत" : "Today / Shubha Sait"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-danger)]" />
              {locale === "ne" ? "सरकारी बिदा / पर्व" : "Official Holiday / Event"}
            </span>
          </div>
        </section>

        {/* Right Panel: Official vs Unofficial Holidays + Shubha Sait + Govt Office Hours */}
        <aside className="space-y-5 lg:col-span-5">
          {/* Holidays & Events Card */}
          <section className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2.5">
              <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
                {locale === "ne" ? "सार्वजनिक बिदा र पर्वहरू" : "Holidays & Observances"}
              </h2>
              <div className="inline-flex rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5 text-[11px] font-semibold">
                {(
                  [
                    ["ALL", locale === "ne" ? "सबै" : "All"],
                    ["OFFICIAL", locale === "ne" ? "सरकारी" : "Official"],
                    ["UNOFFICIAL", locale === "ne" ? "अनौपचारिक" : "Community"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setEventFilter(key)}
                    className={`mds-interactive rounded-[3px] px-2 py-0.5 ${
                      eventFilter === key
                        ? "bg-[var(--color-primary)] text-white"
                        : "text-[var(--color-text-secondary)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredEvents.length === 0 ? (
              <p className="text-xs text-[var(--color-text-muted)]">
                {locale === "ne"
                  ? "यस महिनामा यो श्रेणीअन्तर्गत सूचीकृत पर्व छैन।"
                  : "No listed events in this filter for this month."}
              </p>
            ) : (
              <ul className="divide-y divide-[var(--color-border)] text-xs">
                {filteredEvents.map((ev) => (
                  <li key={ev.id} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedDay(ev.bsDay)}
                        className="text-left font-bold text-[var(--color-text-primary)] hover:text-[var(--color-primary)]"
                      >
                        {locale === "ne" ? ev.titleNe : ev.titleEn}
                      </button>
                      <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--color-primary)]">
                        {formatNumberForLocale(ev.bsDay, locale)}{" "}
                        {locale === "ne" ? view.bsMonthNameNe : view.bsMonthNameEn}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          ev.isPublicHoliday
                            ? "bg-[var(--color-danger-subtle)] text-[var(--color-danger)]"
                            : "bg-[var(--color-accent-subtle)] text-[var(--color-accent-foreground)]"
                        }`}
                      >
                        {ev.isPublicHoliday
                          ? locale === "ne"
                            ? "नेपाल सरकार आधिकारिक बिदा"
                            : "Official Nepal Govt Holiday"
                          : ev.holidayScope === "COMMUNITY_REGIONAL"
                            ? locale === "ne"
                              ? "क्षेत्रीय / सामुदायिक बिदा"
                              : "Regional / Community Holiday"
                            : locale === "ne"
                              ? "अनौपचारिक पर्व / व्रत"
                              : "Unofficial Observance"}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Shubha Sait Card */}
          <section className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
            <h2 className="mb-3 border-b border-[var(--color-border)] pb-2 text-sm font-bold text-[var(--color-text-primary)]">
              {locale === "ne"
                ? `शुभ साइत — ${view.bsMonthNameNe} ${formatNumberForLocale(view.bsYear, "ne")}`
                : `Shubha Sait — ${view.bsMonthNameEn} ${view.bsYear}`}
            </h2>
            <div className="space-y-2.5 text-xs">
              {(
                [
                  ["bibaha", view.sait.bibaha],
                  ["bratabandha", view.sait.bratabandha],
                  ["pasni", view.sait.pasni],
                  ["grihaPravesh", view.sait.grihaPravesh],
                ] as const
              ).map(([key, days]) => (
                <div key={key} className="flex items-start justify-between gap-3">
                  <span className="font-semibold text-[var(--color-text-secondary)]">
                    {SAIT_LABELS[key][locale]}
                  </span>
                  <div className="flex flex-wrap justify-end gap-1">
                    {days.length === 0 ? (
                      <span className="text-[var(--color-text-muted)]">
                        {locale === "ne" ? "साइत छैन" : "None"}
                      </span>
                    ) : (
                      days.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setSelectedDay(d)}
                          className="mds-interactive mds-press rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--color-primary)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent-subtle)]"
                        >
                          {formatNumberForLocale(d, locale)}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 border-t border-[var(--color-border)] pt-2 text-[11px] text-[var(--color-text-muted)]">
              {locale === "ne"
                ? "नोट: व्यक्तिगत जन्मकुण्डली र शुभ मुहूर्तका लागि स्थानीय पञ्चाङ्ग वा ज्योतिषीसँग पुष्टि गर्नुहोस्।"
                : "Note: Confirm exact ceremonial muhurta with a local panchanga or astrologer for individual horoscopes."}
            </p>
          </section>

          {/* Nepal Govt Office Hours Card */}
          <section className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs">
            <div className="mb-2 flex items-center gap-1.5 font-bold text-[var(--color-text-primary)]">
              <Building2 className="h-4 w-4 text-[var(--color-primary)]" />
              <span>
                {locale === "ne"
                  ? "नेपाल सरकार कार्यालय समय (राजपत्र २०८३)"
                  : "Nepal Govt Office Hours (2083 Rajpatra)"}
              </span>
            </div>
            <ul className="space-y-1 text-[11px] text-[var(--color-text-secondary)]">
              <li>
                {locale === "ne"
                  ? "वैशाख १ – कार्तिक १५: बिहान १०:०० – बेलुका ५:०० (शुक्रबार ३:००)"
                  : "Baisakh 1 – Kartik 15: 10:00 AM – 5:00 PM"}
              </li>
              <li>
                {locale === "ne"
                  ? "कार्तिक १६ – माघ १५ (जाडो): बिहान १०:०० – बेलुका ४:००"
                  : "Kartik 16 – Magh 15 (Winter): 10:00 AM – 4:00 PM"}
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
