import { NextRequest } from "next/server";
import { getClientIp, handleApiError, ok } from "@/lib/http";
import { getCurrentUser } from "@/modules/auth/session";
import { logoutCurrentSession } from "@/modules/auth/service";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    await logoutCurrentSession(user?.id, {
      ipAddress: getClientIp(req),
      userAgent: req.headers.get("user-agent") || undefined,
    });
    return ok({ loggedOut: true });
  } catch (err) {
    return handleApiError(err);
  }
}
