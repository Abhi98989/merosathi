import { NextRequest } from "next/server";
import { handleApiError, ok, parsePagination } from "@/lib/http";
import { requirePermission } from "@/modules/auth/guards";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { listAuditLogs } from "@/modules/audit-logs/service";

export async function GET(req: NextRequest) {
  try {
    await requirePermission(PERMISSIONS.AUDIT_READ);
    const { searchParams } = new URL(req.url);
    const { page, limit } = parsePagination(searchParams, 30, 100);
    const entityType = searchParams.get("entityType") || undefined;
    const { items, total } = await listAuditLogs({ page, limit, entityType });
    return ok(items, { page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    return handleApiError(err);
  }
}
