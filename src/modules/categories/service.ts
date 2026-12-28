import { Language } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import { AuthenticatedUser } from "@/modules/auth/permissions";
import { recordAuditLog } from "@/modules/audit-logs/service";
import { STATIC_CATEGORIES } from "@/modules/articles/static-fallback";

export const categoryUpsertSchema = z.object({
  parentId: z.string().cuid().optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
  nameNe: z.string().trim().min(1, "Nepali name is required").max(120),
  slugNe: z.string().trim().min(1, "Nepali slug is required").max(120),
  descriptionNe: z.string().trim().max(400).optional().nullable(),
  nameEn: z.string().trim().min(1, "English name is required").max(120),
  slugEn: z.string().trim().min(1, "English slug is required").max(120),
  descriptionEn: z.string().trim().max(400).optional().nullable(),
});

export type CategoryUpsertInput = z.infer<typeof categoryUpsertSchema>;

export async function listCategories(activeOnly = false) {
  if (!isDatabaseConfigured()) return STATIC_CATEGORIES;
  return prisma.category.findMany({
    where: activeOnly ? { isActive: true } : {},
    include: {
      translations: true,
      _count: { select: { articles: true } },
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function getCategoryBySlug(language: Language, slug: string) {
  if (!isDatabaseConfigured()) {
    return (
      STATIC_CATEGORIES.find((c) =>
        c.translations.some((t) => t.language === language && t.slug === slug)
      ) ?? null
    );
  }
  const tr = await prisma.categoryTranslation.findUnique({
    where: { language_slug: { language, slug } },
    include: { category: { include: { translations: true } } },
  });
  return tr?.category ?? null;
}

export async function createCategory(input: CategoryUpsertInput, actor: AuthenticatedUser) {
  const created = await prisma.category.create({
    data: {
      parentId: input.parentId || null,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
      translations: {
        create: [
          {
            language: Language.NE,
            name: input.nameNe,
            slug: input.slugNe,
            description: input.descriptionNe || null,
          },
          {
            language: Language.EN,
            name: input.nameEn,
            slug: input.slugEn,
            description: input.descriptionEn || null,
          },
        ],
      },
    },
    include: { translations: true },
  });

  await recordAuditLog({
    userId: actor.id,
    action: "category.create",
    entityType: "Category",
    entityId: created.id,
  });

  return created;
}

export async function updateCategory(
  id: string,
  input: CategoryUpsertInput,
  actor: AuthenticatedUser
) {
  const updated = await prisma.$transaction(async (tx) => {
    await tx.categoryTranslation.upsert({
      where: { categoryId_language: { categoryId: id, language: Language.NE } },
      update: {
        name: input.nameNe,
        slug: input.slugNe,
        description: input.descriptionNe || null,
      },
      create: {
        categoryId: id,
        language: Language.NE,
        name: input.nameNe,
        slug: input.slugNe,
        description: input.descriptionNe || null,
      },
    });
    await tx.categoryTranslation.upsert({
      where: { categoryId_language: { categoryId: id, language: Language.EN } },
      update: {
        name: input.nameEn,
        slug: input.slugEn,
        description: input.descriptionEn || null,
      },
      create: {
        categoryId: id,
        language: Language.EN,
        name: input.nameEn,
        slug: input.slugEn,
        description: input.descriptionEn || null,
      },
    });
    return tx.category.update({
      where: { id },
      data: {
        parentId: input.parentId || null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
      include: { translations: true },
    });
  });

  await recordAuditLog({
    userId: actor.id,
    action: "category.update",
    entityType: "Category",
    entityId: id,
  });

  return updated;
}

export async function deleteCategory(id: string, actor: AuthenticatedUser) {
  await prisma.category.delete({ where: { id } });
  await recordAuditLog({
    userId: actor.id,
    action: "category.delete",
    entityType: "Category",
    entityId: id,
  });
}
