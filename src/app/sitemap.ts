import type { MetadataRoute } from "next";
import { ArticleStatus, Language } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import { absoluteUrl } from "@/modules/seo/service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/ne"), lastModified: now, changeFrequency: "hourly", priority: 1.0 },
    { url: absoluteUrl("/en"), lastModified: now, changeFrequency: "hourly", priority: 1.0 },
    { url: absoluteUrl("/ne/weather"), lastModified: now, changeFrequency: "hourly", priority: 0.8 },
    { url: absoluteUrl("/en/weather"), lastModified: now, changeFrequency: "hourly", priority: 0.8 },
    { url: absoluteUrl("/ne/patro"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/en/patro"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
  ];

  if (!isDatabaseConfigured()) return entries;

  try {
    const [categories, articles] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        include: { translations: true },
      }),
      prisma.article.findMany({
        where: { status: ArticleStatus.PUBLISHED },
        select: {
          updatedAt: true,
          translations: { select: { language: true, slug: true } },
        },
        orderBy: { publishedAt: "desc" },
        take: 5000,
      }),
    ]);

    for (const cat of categories) {
      for (const tr of cat.translations) {
        const lang = tr.language === Language.NE ? "ne" : "en";
        entries.push({
          url: absoluteUrl(`/${lang}/categories/${tr.slug}`),
          lastModified: cat.updatedAt,
          changeFrequency: "daily",
          priority: 0.7,
        });
      }
    }

    for (const art of articles) {
      for (const tr of art.translations) {
        const lang = tr.language === Language.NE ? "ne" : "en";
        entries.push({
          url: absoluteUrl(`/${lang}/articles/${tr.slug}`),
          lastModified: art.updatedAt,
          changeFrequency: "weekly",
          priority: 0.9,
        });
      }
    }
  } catch {
    // Return static entries if DB is temporarily unreachable
  }

  return entries;
}
