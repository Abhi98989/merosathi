import { notFound } from "next/navigation";
import { Language } from "@prisma/client";
import { getCurrentUser } from "@/modules/auth/session";
import { hasPermission, PERMISSIONS } from "@/modules/auth/permissions";
import { getArticleById, YoutubeEmbedItem } from "@/modules/articles/service";
import { listCategories } from "@/modules/categories/service";
import { listAuthors } from "@/modules/authors/service";
import { listTags } from "@/modules/tags/service";
import { listMedia } from "@/modules/media/service";
import { ArticleEditorForm } from "@/components/admin/ArticleEditorForm";

export const dynamic = "force-dynamic";

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [user, article, categories, authors, tags, mediaRes] = await Promise.all([
    getCurrentUser(),
    getArticleById(id),
    listCategories(false),
    listAuthors(false),
    listTags(),
    listMedia(1, 50),
  ]);

  if (!article) notFound();

  const ne = article.translations.find((t) => t.language === Language.NE);
  const en = article.translations.find((t) => t.language === Language.EN);
  const embeds = Array.isArray(article.youtubeEmbeds)
    ? (article.youtubeEmbeds as unknown as YoutubeEmbedItem[]).map((e) => ({
        urlOrId: e.videoId,
        titleNe: e.titleNe || "",
        titleEn: e.titleEn || "",
      }))
    : [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Edit Article</h1>
      <ArticleEditorForm
        mode="edit"
        articleId={article.id}
        canPublish={user ? hasPermission(user, PERMISSIONS.ARTICLE_PUBLISH) : false}
        canFeature={user ? hasPermission(user, PERMISSIONS.ARTICLE_FEATURE) : false}
        categories={categories.map((c) => ({
          id: c.id,
          nameEn: c.translations.find((t) => t.language === Language.EN)?.name ?? "",
          nameNe: c.translations.find((t) => t.language === Language.NE)?.name ?? "",
        }))}
        authors={authors.map((a) => ({ id: a.id, nameEn: a.nameEn, nameNe: a.nameNe }))}
        tags={tags.map((t) => ({ id: t.id, nameEn: t.nameEn, nameNe: t.nameNe }))}
        media={mediaRes.items.map((m) => ({ id: m.id, url: m.url, originalName: m.originalName }))}
        initialData={{
          status: article.status,
          isFeatured: article.isFeatured,
          featuredOrder: article.featuredOrder,
          categoryId: article.categoryId,
          authorId: article.authorId,
          featuredImageId: article.featuredImageId,
          tagIds: article.tags.map((t) => t.tagId),
          youtubeEmbeds: embeds,
          ne: ne
            ? {
                title: ne.title,
                slug: ne.slug,
                excerpt: ne.excerpt,
                content: ne.content,
                seoTitle: ne.seoTitle || "",
                seoDescription: ne.seoDescription || "",
                canonicalUrl: ne.canonicalUrl || "",
              }
            : undefined,
          en: en
            ? {
                title: en.title,
                slug: en.slug,
                excerpt: en.excerpt,
                content: en.content,
                seoTitle: en.seoTitle || "",
                seoDescription: en.seoDescription || "",
                canonicalUrl: en.canonicalUrl || "",
              }
            : undefined,
        }}
      />
    </div>
  );
}
