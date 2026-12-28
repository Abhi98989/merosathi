import Link from "next/link";
import { ArticleStatus, Language } from "@prisma/client";
import { listAdminArticles } from "@/modules/articles/service";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const status =
    sp.status && Object.values(ArticleStatus).includes(sp.status as ArticleStatus)
      ? (sp.status as ArticleStatus)
      : undefined;
  const page = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);

  const { items, total } = await listAdminArticles({ page, limit: 20, status });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Articles ({total})</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Manage independently authored Nepali and English articles.
          </p>
        </div>
        <Link
          href="/admin/articles/new"
          className="rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)]"
        >
          + New Article
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {([undefined, "PUBLISHED", "REVIEW", "DRAFT", "ARCHIVED"] as const).map((st) => (
          <Link
            key={st ?? "ALL"}
            href={st ? `/admin/articles?status=${st}` : "/admin/articles"}
            className={`rounded-[var(--radius-sm)] border px-3 py-1.5 font-medium ${
              status === st
                ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]"
                : "border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-secondary)]"
            }`}
          >
            {st ?? "All"}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface)] text-xs uppercase text-[var(--color-text-muted)]">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Languages</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[var(--color-text-muted)]">
                  No articles found.
                </td>
              </tr>
            ) : (
              items.map((article) => {
                const ne = article.translations.find((t) => t.language === Language.NE);
                const en = article.translations.find((t) => t.language === Language.EN);
                const catEn = article.category.translations.find((t) => t.language === Language.EN);
                return (
                  <tr key={article.id} className="hover:bg-[var(--color-surface)]">
                    <td className="px-4 py-3">
                      <div className="font-semibold">{ne?.title || en?.title || "Untitled"}</div>
                      {ne && en && (
                        <div className="text-xs text-[var(--color-text-muted)]">{en.title}</div>
                      )}
                      {article.isFeatured && (
                        <span className="mt-1 inline-block rounded bg-[var(--color-accent-subtle)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--color-accent-foreground)]">
                          FEATURED
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">
                      {ne && <span className="mr-1 rounded border border-[var(--color-border)] px-1.5 py-0.5">NE</span>}
                      {en && <span className="rounded border border-[var(--color-border)] px-1.5 py-0.5">EN</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--color-text-secondary)]">
                      {catEn?.name || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-[var(--color-surface-muted)] px-2 py-0.5 text-xs font-semibold">
                        {article.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--color-text-muted)]">
                      {new Date(article.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/articles/${article.id}`}
                        className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
