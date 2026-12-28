import { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/http";
import { getPatroMonthView } from "@/modules/nepali-calendar/service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const yearParam = searchParams.get("year");
    const monthParam = searchParams.get("month");
    const year = yearParam ? Number.parseInt(yearParam, 10) : undefined;
    const month = monthParam ? Number.parseInt(monthParam, 10) : undefined;

    const view = await getPatroMonthView(year, month);
    return ok(view);
  } catch (err) {
    return handleApiError(err);
  }
}
