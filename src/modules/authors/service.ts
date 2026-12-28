import { z } from "zod";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import { AuthenticatedUser } from "@/modules/auth/permissions";
import { recordAuditLog } from "@/modules/audit-logs/service";
import { STATIC_AUTHORS } from "@/modules/articles/static-fallback";

export const authorUpsertSchema = z.object({
  slug: z.string().trim().min(2).max(100),
  nameNe: z.string().trim().min(1).max(120),
  nameEn: z.string().trim().min(1).max(120),
  roleNe: z.string().trim().max(120).optional().nullable(),
  roleEn: z.string().trim().max(120).optional().nullable(),
  bioNe: z.string().trim().max(800).optional().nullable(),
  bioEn: z.string().trim().max(800).optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  avatarMediaId: z.string().cuid().optional().nullable(),
  isActive: z.boolean().default(true),
});

export type AuthorUpsertInput = z.infer<typeof authorUpsertSchema>;

export async function listAuthors(activeOnly = false) {
  if (!isDatabaseConfigured()) return [];
  return prisma.author.findMany({
    where: activeOnly ? { isActive: true } : {},
    include: { avatarMedia: true, _count: { select: { articles: true } } },
    orderBy: { nameEn: "asc" },
  });
}

export async function getAuthorBySlug(slug: string) {
  if (!isDatabaseConfigured()) {
    return STATIC_AUTHORS.find((a) => a.slug === slug) ?? null;
  }
  return prisma.author.findUnique({
    where: { slug },
    include: { avatarMedia: true },
  });
}

export async function createAuthor(input: AuthorUpsertInput, actor: AuthenticatedUser) {
  const created = await prisma.author.create({
    data: {
      slug: input.slug,
      nameNe: input.nameNe,
      nameEn: input.nameEn,
      roleNe: input.roleNe || null,
      roleEn: input.roleEn || null,
      bioNe: input.bioNe || null,
      bioEn: input.bioEn || null,
      email: input.email || null,
      avatarMediaId: input.avatarMediaId || null,
      isActive: input.isActive,
    },
  });

  await recordAuditLog({
    userId: actor.id,
    action: "author.create",
    entityType: "Author",
    entityId: created.id,
  });

  return created;
}

export async function deleteAuthor(id: string, actor: AuthenticatedUser) {
  await prisma.author.delete({ where: { id } });
  await recordAuditLog({
    userId: actor.id,
    action: "author.delete",
    entityType: "Author",
    entityId: id,
  });
}
