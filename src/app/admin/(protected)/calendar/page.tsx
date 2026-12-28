"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

interface CalendarEventRow {
  id: string;
  bsYear: number;
  bsMonth: number;
  bsDay: number;
  titleNe: string;
  titleEn: string;
  eventType: string;
  isPublicHoliday: boolean;
}

export default function AdminCalendarPage() {
  const [bsYear, setBsYear] = useState(2083);
  const [bsMonth, setBsMonth] = useState(9);
  const [bsDay, setBsDay] = useState(15);
  const [titleNe, setTitleNe] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [isPublicHoliday, setIsPublicHoliday] = useState(false);
  const [events, setEvents] = useState<CalendarEventRow[]>([]);

  const load = useCallback(async (year: number, month: number) => {
    const res = await fetch(`/api/admin/calendar?year=${year}&month=${month}`);
    const json = await res.json();
    if (json.success) setEvents(json.data);
  }, []);

  useEffect(() => {
    void load(bsYear, bsMonth);
  }, [bsYear, bsMonth, load]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/calendar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bsYear,
        bsMonth,
        bsDay,
        titleNe,
        titleEn,
        eventType: isPublicHoliday ? "PUBLIC_HOLIDAY" : "FESTIVAL",
        isPublicHoliday,
      }),
    });
    if (res.ok) {
      setTitleNe("");
      setTitleEn("");
      await load(bsYear, bsMonth);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/calendar?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await load(bsYear, bsMonth);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Nepali Patro — Events & Holidays</h1>
      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5 sm:grid-cols-3 lg:grid-cols-6"
      >
        <input
          type="number"
          min={2000}
          max={2090}
          value={bsYear}
          onChange={(e) => setBsYear(Number(e.target.value))}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
          placeholder="BS Year"
        />
        <input
          type="number"
          min={1}
          max={12}
          value={bsMonth}
          onChange={(e) => setBsMonth(Number(e.target.value))}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
          placeholder="BS Month (1-12)"
        />
        <input
          type="number"
          min={1}
          max={32}
          value={bsDay}
          onChange={(e) => setBsDay(Number(e.target.value))}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
          placeholder="BS Day"
        />
        <input
          required
          placeholder="Event Name (Nepali)"
          value={titleNe}
          onChange={(e) => setTitleNe(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Event Name (English)"
          value={titleEn}
          onChange={(e) => setTitleEn(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-xs">
            <input
              type="checkbox"
              checked={isPublicHoliday}
              onChange={(e) => setIsPublicHoliday(e.target.checked)}
            />
            Holiday
          </label>
          <button
            type="submit"
            className="flex-1 rounded bg-[var(--color-primary)] px-3 py-2 text-sm font-semibold text-[var(--color-primary-foreground)]"
          >
            Add
          </button>
        </div>
      </form>

      <div className="divide-y divide-[var(--color-border)] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)]">
        {events.length === 0 ? (
          <p className="p-5 text-sm text-[var(--color-text-muted)]">
            No events configured for {bsYear}/{bsMonth} BS.
          </p>
        ) : (
          events.map((ev) => (
            <div key={ev.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <div>
                <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                  {ev.bsYear}-{String(ev.bsMonth).padStart(2, "0")}-{String(ev.bsDay).padStart(2, "0")} BS
                </span>
                <span className="ml-3 font-medium">
                  {ev.titleNe} / {ev.titleEn}
                </span>
                {ev.isPublicHoliday && (
                  <span className="ml-2 rounded bg-[var(--color-danger-subtle)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--color-danger)]">
                    HOLIDAY
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(ev.id)}
                className="text-xs font-medium text-[var(--color-danger)] hover:underline"
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
