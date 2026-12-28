import { NextRequest } from "next/server";
import { getClientIp, handleApiError, ok } from "@/lib/http";
import { assertRateLimit } from "@/lib/rate-limit";
import { getDistrictWeather, listWeatherDistricts } from "@/modules/weather/service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    assertRateLimit({
      key: `pub:weather:${getClientIp(req)}`,
      limit: 60,
      windowMs: 60 * 1000,
    });

    const { searchParams } = new URL(req.url);
    if (searchParams.get("list") === "1") {
      const districts = await listWeatherDistricts();
      return ok({ districts, count: districts.length });
    }

    const district = searchParams.get("district") || "kathmandu";
    const result = await getDistrictWeather(district);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
