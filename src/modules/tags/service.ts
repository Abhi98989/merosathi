import { z } from "zod";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import { AuthenticatedUser } from "@/modules/auth/permissions";
import { recordAuditLog } from "@/modules/audit-logs/service";

export const tagUpsertSchema = z.object({
  nameNe: z.string().trim().min(1).max(80),
  nameEn: z.string().trim().min(1).max(80),
  slugNe: z.string().trim().min(1).max(100),
  slugEn: z.string().trim().min(1).max(100),
});

export type TagUpsertInput = z.infer<typeof tagUpsertSchema>;

export async function listTags() {
  if (!isDatabaseConfigured()) return [];
  return prisma.tag.findMany({
    include: { _count: { select: { articles: true } } },
    orderBy: { nameEn: "asc" },
  });
}

export async function createTag(input: TagUpsertInput, actor: AuthenticatedUser) {
  const created = await prisma.tag.create({ data: input });
  await recordAuditLog({
    userId: actor.id,
    action: "tag.create",
    entityType: "Tag",
    entityId: created.id,
  });
  return created;
}

export async function deleteTag(id: string, actor: AuthenticatedUser) {
  await prisma.tag.delete({ where: { id } });
  await recordAuditLog({
    userId: actor.id,
    action: "tag.delete",
    entityType: "Tag",
    entityId: id,
  });
}
