import { Language } from "@prisma/client";
import { getCurrentUser } from "@/modules/auth/session";
import { hasPermission, PERMISSIONS } from "@/modules/auth/permissions";
import { listCategories } from "@/modules/categories/service";
import { listAuthors } from "@/modules/authors/service";
import { listTags } from "@/modules/tags/service";
import { listMedia } from "@/modules/media/service";
import { ArticleEditorForm } from "@/components/admin/ArticleEditorForm";

export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  const [user, categories, authors, tags, mediaRes] = await Promise.all([
    getCurrentUser(),
    listCategories(false),
    listAuthors(true),
    listTags(),
    listMedia(1, 50),
  ]);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Create Bilingual Article</h1>
      <ArticleEditorForm
        mode="create"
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
      />
    </div>
  );
}
