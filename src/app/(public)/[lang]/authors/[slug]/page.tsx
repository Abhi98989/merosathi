import { notFound } from "next/navigation";
import { getUiStrings, isValidLocale, localeToLanguage } from "@/lib/i18n";
import { getAuthorBySlug } from "@/modules/authors/service";
import { listPublishedArticles } from "@/modules/articles/service";
import { mapArticleToCard } from "@/modules/articles/mapper";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { AuthorInformation } from "@/components/editorial/AuthorInformation";
import { ArticleGrid } from "@/components/editorial/ArticleGrid";
import { Pagination } from "@/components/controls/Pagination";

export const revalidate = 60;

export default async function AuthorPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string; slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) notFound();

  const author = await getAuthorBySlug(slug);
  if (!author) notFound();

  const ui = getUiStrings(lang);
  const language = localeToLanguage(lang);
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);
  const limit = 12;

  const { items, total } = await listPublishedArticles({
    language,
    page,
    limit,
    authorSlug: slug,
  });

  const cards = items
    .map((a) => mapArticleToCard(a, lang))
    .filter((c): c is NonNullable<typeof c> => c !== null);

  const name = lang === "ne" ? author.nameNe : author.nameEn;

  return (
    <div className="mds-fade-in space-y-6">
      <Breadcrumbs
        items={[
          { label: ui.home, href: `/${lang}` },
          { label: name },
        ]}
      />

      <AuthorInformation
        locale={lang}
        slug={author.slug}
        name={name}
        role={lang === "ne" ? author.roleNe : author.roleEn}
        bio={lang === "ne" ? author.bioNe : author.bioEn}
        avatarUrl={author.avatarMedia?.url}
      />

      <ArticleGrid locale={lang} articles={cards} />

      <Pagination
        locale={lang}
        basePath={`/${lang}/authors/${slug}`}
        currentPage={page}
        totalPages={Math.ceil(total / limit)}
      />
    </div>
  );
}
