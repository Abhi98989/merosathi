import NepaliDate from "nepali-date-converter";
import { CalendarEventType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import { toNepaliDigits } from "@/lib/i18n";
import { AuthenticatedUser } from "@/modules/auth/permissions";
import { recordAuditLog } from "@/modules/audit-logs/service";
import {
  computeDailyPanchanga,
  DailyPanchangaInfo,
  getMonthlySait,
  HolidayScope,
  MonthlySaitData,
  PATRO_2083_EVENTS,
} from "./patro-data-2083";

export const BS_MONTHS_EN = [
  "Baisakh",
  "Jestha",
  "Ashadh",
  "Shrawan",
  "Bhadra",
  "Ashwin",
  "Kartik",
  "Mangsir",
  "Poush",
  "Magh",
  "Falgun",
  "Chaitra",
] as const;

export const BS_MONTHS_NE = [
  "वैशाख",
  "जेठ",
  "असार",
  "साउन",
  "भदौ",
  "असोज",
  "कार्तिक",
  "मंसिर",
  "पुस",
  "माघ",
  "फागुन",
  "चैत",
] as const;

export const WEEKDAYS_EN = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const WEEKDAYS_NE = [
  "आइतबार",
  "सोमबार",
  "मंगलबार",
  "बुधबार",
  "बिहीबार",
  "शुक्रबार",
  "शनिबार",
] as const;

export interface PatroDateInfo {
  bsYear: number;
  bsMonth: number; // 1-12
  bsDay: number;
  bsMonthNameEn: string;
  bsMonthNameNe: string;
  bsFormattedEn: string;
  bsFormattedNe: string;
  adDateIso: string;
  adFormatted: string;
  weekdayIndex: number; // 0 = Sun, 6 = Sat
  weekdayEn: string;
  weekdayNe: string;
}

export interface CalendarEventItem {
  id: string;
  bsYear: number;
  bsMonth: number;
  bsDay: number;
  titleNe: string;
  titleEn: string;
  descriptionNe: string | null;
  descriptionEn: string | null;
  eventType: CalendarEventType;
  isPublicHoliday: boolean;
  holidayScope?: HolidayScope;
}

export interface PatroMonthCell {
  bsYear: number;
  bsMonth: number;
  bsDay: number;
  adDateIso: string;
  adDay: number;
  adMonthShort: string;
  weekdayIndex: number;
  isToday: boolean;
  isSaturday: boolean;
  events: CalendarEventItem[];
  panchanga: DailyPanchangaInfo;
  saitTags: string[];
}

export interface PatroMonthView {
  bsYear: number;
  bsMonth: number;
  bsMonthNameEn: string;
  bsMonthNameNe: string;
  leadingEmptyCells: number;
  days: PatroMonthCell[];
  events: CalendarEventItem[];
  sait: MonthlySaitData;
  today: PatroDateInfo;
}

/**
 * Converts a Gregorian Date to Bikram Sambat using verified BS month-length lookup tables
 * (via nepali-date-converter) — never approximate year-offset math.
 */
export function convertAdToBs(date: Date = new Date()): PatroDateInfo {
  const nd = new NepaliDate(date);
  const bsYear = nd.getYear();
  const bsMonth = nd.getMonth() + 1; // library uses 0-indexed months
  const bsDay = nd.getDate();
  const weekdayIndex = date.getDay();

  const bsMonthNameEn = BS_MONTHS_EN[bsMonth - 1] ?? "Baisakh";
  const bsMonthNameNe = BS_MONTHS_NE[bsMonth - 1] ?? "वैशाख";
  const weekdayEn = WEEKDAYS_EN[weekdayIndex] ?? "Sunday";
  const weekdayNe = WEEKDAYS_NE[weekdayIndex] ?? "आइतबार";

  const adDateIso = date.toISOString().slice(0, 10);
  const adFormatted = date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return {
    bsYear,
    bsMonth,
    bsDay,
    bsMonthNameEn,
    bsMonthNameNe,
    bsFormattedEn: `${bsMonthNameEn} ${bsDay}, ${bsYear} BS`,
    bsFormattedNe: `${toNepaliDigits(bsYear)} ${bsMonthNameNe} ${toNepaliDigits(bsDay)}`,
    adDateIso,
    adFormatted,
    weekdayIndex,
    weekdayEn,
    weekdayNe,
  };
}

/**
 * Converts a Bikram Sambat (year, month 1-12, day) date to a Gregorian Date.
 */
export function convertBsToAd(bsYear: number, bsMonth: number, bsDay: number): Date {
  const nd = new NepaliDate(bsYear, bsMonth - 1, bsDay);
  return nd.toJsDate();
}

/**
 * Computes the exact number of days in a BS month by stepping day-by-day until the BS month rolls over.
 */
export function getDaysInBsMonth(bsYear: number, bsMonth: number): number {
  const firstAd = convertBsToAd(bsYear, bsMonth, 1);
  let count = 28;
  for (let d = 29; d <= 33; d++) {
    const candidate = new Date(firstAd.getTime() + (d - 1) * 86_400_000);
    const converted = new NepaliDate(candidate);
    if (converted.getYear() === bsYear && converted.getMonth() + 1 === bsMonth) {
      count = d;
    } else {
      break;
    }
  }
  return count;
}

export const calendarEventSchema = z.object({
  bsYear: z.coerce.number().int().min(2000).max(2090),
  bsMonth: z.coerce.number().int().min(1).max(12),
  bsDay: z.coerce.number().int().min(1).max(32),
  titleNe: z.string().trim().min(1).max(160),
  titleEn: z.string().trim().min(1).max(160),
  descriptionNe: z.string().trim().max(500).optional().nullable(),
  descriptionEn: z.string().trim().max(500).optional().nullable(),
  eventType: z.nativeEnum(CalendarEventType).default(CalendarEventType.FESTIVAL),
  isPublicHoliday: z.boolean().default(false),
});

export type CalendarEventInput = z.infer<typeof calendarEventSchema>;

export async function listMonthEvents(bsYear: number, bsMonth: number): Promise<CalendarEventItem[]> {
  const staticEvents: CalendarEventItem[] = PATRO_2083_EVENTS.filter(
    (e) => e.bsYear === bsYear && e.bsMonth === bsMonth
  );

  if (!isDatabaseConfigured()) return staticEvents;
  try {
    const dbEvents = await prisma.calendarEvent.findMany({
      where: { bsYear, bsMonth },
      orderBy: [{ bsDay: "asc" }, { createdAt: "asc" }],
    });
    const mappedDb: CalendarEventItem[] = dbEvents.map((ev) => ({
      ...ev,
      holidayScope: ev.isPublicHoliday ? "OFFICIAL_GOVT" : "UNOFFICIAL_OBSERVANCE",
    }));
    // Merge curated 2083 Rajpatra entries with admin-added DB events (dedupe by day+titleEn)
    const seen = new Set(mappedDb.map((e) => `${e.bsDay}:${e.titleEn.toLowerCase()}`));
    return [...mappedDb, ...staticEvents.filter((e) => !seen.has(`${e.bsDay}:${e.titleEn.toLowerCase()}`))].sort(
      (a, b) => a.bsDay - b.bsDay
    );
  } catch {
    return staticEvents;
  }
}

export async function getPatroMonthView(bsYear?: number, bsMonth?: number): Promise<PatroMonthView> {
  const today = convertAdToBs(new Date());
  const year = bsYear && bsYear >= 2000 && bsYear <= 2090 ? bsYear : today.bsYear;
  const month = bsMonth && bsMonth >= 1 && bsMonth <= 12 ? bsMonth : today.bsMonth;

  const events = await listMonthEvents(year, month);
  const sait = getMonthlySait(year, month);
  const eventsByDay = new Map<number, CalendarEventItem[]>();
  for (const ev of events) {
    const list = eventsByDay.get(ev.bsDay) ?? [];
    list.push(ev);
    eventsByDay.set(ev.bsDay, list);
  }

  const totalDays = getDaysInBsMonth(year, month);
  const firstAd = convertBsToAd(year, month, 1);
  const leadingEmptyCells = firstAd.getDay();

  const days: PatroMonthCell[] = [];
  for (let d = 1; d <= totalDays; d++) {
    const adDate = new Date(firstAd.getTime() + (d - 1) * 86_400_000);
    const weekdayIndex = adDate.getDay();
    const saitTags: string[] = [];
    if (sait.bibaha.includes(d)) saitTags.push("bibaha");
    if (sait.bratabandha.includes(d)) saitTags.push("bratabandha");
    if (sait.pasni.includes(d)) saitTags.push("pasni");
    if (sait.grihaPravesh.includes(d)) saitTags.push("grihaPravesh");

    days.push({
      bsYear: year,
      bsMonth: month,
      bsDay: d,
      adDateIso: adDate.toISOString().slice(0, 10),
      adDay: adDate.getDate(),
      adMonthShort: adDate.toLocaleDateString("en-US", { month: "short" }),
      weekdayIndex,
      isToday: year === today.bsYear && month === today.bsMonth && d === today.bsDay,
      isSaturday: weekdayIndex === 6,
      events: eventsByDay.get(d) ?? [],
      panchanga: computeDailyPanchanga(adDate, month),
      saitTags,
    });
  }

  return {
    bsYear: year,
    bsMonth: month,
    bsMonthNameEn: BS_MONTHS_EN[month - 1] ?? "Baisakh",
    bsMonthNameNe: BS_MONTHS_NE[month - 1] ?? "वैशाख",
    leadingEmptyCells,
    days,
    events,
    sait,
    today,
  };
}

export async function createCalendarEvent(input: CalendarEventInput, actor: AuthenticatedUser) {
  const adDate = convertBsToAd(input.bsYear, input.bsMonth, input.bsDay);
  const created = await prisma.calendarEvent.create({
    data: {
      ...input,
      descriptionNe: input.descriptionNe || null,
      descriptionEn: input.descriptionEn || null,
      adDate,
      createdById: actor.id,
    },
  });

  await recordAuditLog({
    userId: actor.id,
    action: "calendar_event.create",
    entityType: "CalendarEvent",
    entityId: created.id,
  });

  return created;
}

export async function deleteCalendarEvent(id: string, actor: AuthenticatedUser) {
  await prisma.calendarEvent.delete({ where: { id } });
  await recordAuditLog({
    userId: actor.id,
    action: "calendar_event.delete",
    entityType: "CalendarEvent",
    entityId: id,
  });
}
