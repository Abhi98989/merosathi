import { NextRequest } from "next/server";
import { getClientIp, handleApiError, ok } from "@/lib/http";
import { assertRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/modules/auth/schema";
import { loginWithEmailPassword } from "@/modules/auth/service";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    assertRateLimit({ key: `auth:login:${ip}`, limit: 10, windowMs: 15 * 60 * 1000 });

    const body = await req.json();
    const input = loginSchema.parse(body);
    const user = await loginWithEmailPassword(input, {
      ipAddress: ip,
      userAgent: req.headers.get("user-agent") || undefined,
    });

    return ok({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
