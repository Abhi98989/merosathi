import { NextRequest } from "next/server";
import { created, handleApiError, ok } from "@/lib/http";
import { ValidationError } from "@/lib/errors";
import { requirePermission } from "@/modules/auth/guards";
import { PERMISSIONS } from "@/modules/auth/permissions";
import {
  calendarEventSchema,
  createCalendarEvent,
  deleteCalendarEvent,
  listMonthEvents,
} from "@/modules/nepali-calendar/service";

export async function GET(req: NextRequest) {
  try {
    await requirePermission(PERMISSIONS.CALENDAR_MANAGE);
    const { searchParams } = new URL(req.url);
    const year = Number.parseInt(searchParams.get("year") || "2083", 10);
    const month = Number.parseInt(searchParams.get("month") || "1", 10);
    const events = await listMonthEvents(year, month);
    return ok(events);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.CALENDAR_MANAGE);
    const input = calendarEventSchema.parse(await req.json());
    return created(await createCalendarEvent(input, actor));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.CALENDAR_MANAGE);
    const id = new URL(req.url).searchParams.get("id") || "";
    if (!id) throw new ValidationError("Calendar event id is required");
    await deleteCalendarEvent(id, actor);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
