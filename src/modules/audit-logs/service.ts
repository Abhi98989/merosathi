import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import { logger } from "@/lib/logger";

export interface AuditLogInput {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string;
  userAgent?: string;
}

export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        metadata: input.metadata,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
      },
    });
  } catch (err) {
    logger.warn("audit_log_write_failed", {
      action: input.action,
      entityType: input.entityType,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

export async function listAuditLogs(options: { page: number; limit: number; entityType?: string }) {
  const where = options.entityType ? { entityType: options.entityType } : {};
  const skip = (options.page - 1) * options.limit;

  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: options.limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { items, total };
}
