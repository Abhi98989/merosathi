import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Language } from "@prisma/client";
import { Calendar, Clock, CloudSun, CalendarDays } from "lucide-react";
import { formatNumberForLocale, getUiStrings, isValidLocale, localeToLanguage } from "@/lib/i18n";
import { buildYoutubeEmbedUrl } from "@/lib/sanitize";
import {
  getPublishedArticleBySlug,
  listPublishedArticles,
  YoutubeEmbedItem,
} from "@/modules/articles/service";
import { mapArticleToCard } from "@/modules/articles/mapper";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
} from "@/modules/seo/service";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { AuthorInformation } from "@/components/editorial/AuthorInformation";
import { ArticleGrid } from "@/components/editorial/ArticleGrid";
import { ReadingProgressBar } from "@/components/editorial/ReadingProgressBar";
import { ShareArticleButton } from "@/components/editorial/ShareArticleButton";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) return {};
  const language = localeToLanguage(lang);
  const article = await getPublishedArticleBySlug(language, slug);
  if (!article) return {};

  const tr = article.translations.find((t) => t.language === language);
  const neTr = article.translations.find((t) => t.language === Language.NE);
  const enTr = article.translations.find((t) => t.language === Language.EN);
  if (!tr) return {};

  return buildPageMetadata({
    locale: lang,
    title: tr.seoTitle || tr.title,
    description: tr.seoDescription || tr.excerpt,
    pathname: `/${lang}/articles/${tr.slug}`,
    alternates: {
      ...(neTr ? { ne: `/ne/articles/${neTr.slug}` } : {}),
      ...(enTr ? { en: `/en/articles/${enTr.slug}` } : {}),
    },
    ogImageUrl: tr.ogImage?.url ?? article.featuredImage?.url ?? null,
    type: "article",
    publishedTime: article.publishedAt?.toISOString(),
    modifiedTime: article.updatedAt.toISOString(),
    canonicalUrl: tr.canonicalUrl,
  });
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) notFound();

  const language = localeToLanguage(lang);
  const ui = getUiStrings(lang);
  const article = await getPublishedArticleBySlug(language, slug);
  if (!article) notFound();

  const tr = article.translations.find((t) => t.language === language);
  if (!tr) notFound();

  const catTr =
    article.category.translations.find((t) => t.language === language) ??
    article.category.translations[0];
  const authorName = lang === "ne" ? article.author.nameNe : article.author.nameEn;
  const authorRole = lang === "ne" ? article.author.roleNe : article.author.roleEn;
  const authorBio = lang === "ne" ? article.author.bioNe : article.author.bioEn;

  const youtubeEmbeds = Array.isArray(article.youtubeEmbeds)
    ? (article.youtubeEmbeds as unknown as YoutubeEmbedItem[])
    : [];

  const [relatedRes, latestRes] = await Promise.all([
    listPublishedArticles({
      language,
      page: 1,
      limit: 4,
      categorySlug: catTr?.slug,
    }),
    listPublishedArticles({ language, page: 1, limit: 5 }),
  ]);

  const relatedCards = relatedRes.items
    .filter((a) => a.id !== article.id)
    .slice(0, 3)
    .map((a) => mapArticleToCard(a, lang))
    .filter((c): c is NonNullable<typeof c> => c !== null);

  const sidebarLatest = latestRes.items
    .filter((a) => a.id !== article.id)
    .slice(0, 4)
    .map((a) => mapArticleToCard(a, lang))
    .filter((c): c is NonNullable<typeof c> => c !== null);

  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString(lang === "ne" ? "ne-NP" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const articleJsonLd = buildArticleJsonLd({
    headline: tr.title,
    description: tr.excerpt,
    pathname: `/${lang}/articles/${tr.slug}`,
    locale: lang,
    authorName,
    authorPathname: `/${lang}/authors/${article.author.slug}`,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    imageUrl: article.featuredImage?.url,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: ui.home, pathname: `/${lang}` },
    ...(catTr ? [{ name: catTr.name, pathname: `/${lang}/categories/${catTr.slug}` }] : []),
    { name: tr.title, pathname: `/${lang}/articles/${tr.slug}` },
  ]);

  return (
    <>
      <ReadingProgressBar />

      <div className="mds-fade-in space-y-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />

        <Breadcrumbs
          items={[
            { label: ui.home, href: `/${lang}` },
            ...(catTr ? [{ label: catTr.name, href: `/${lang}/categories/${catTr.slug}` }] : []),
            { label: tr.title },
          ]}
        />

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Primary Reading Column */}
          <article className="space-y-6 lg:col-span-8">
            <header className="space-y-4 border-b border-[var(--color-border)] pb-6">
              {catTr && (
                <Link
                  href={`/${lang}/categories/${catTr.slug}`}
                  className="inline-flex items-center rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-accent-foreground)]"
                >
                  {catTr.name}
                </Link>
              )}

              <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-[var(--color-text-primary)] sm:text-4xl">
                {tr.title}
              </h1>

              <p className="text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
                {tr.excerpt}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--color-text-muted)]">
                  <AuthorInformation
                    locale={lang}
                    slug={article.author.slug}
                    name={authorName}
                    avatarUrl={article.author.avatarMedia?.url}
                    compact
                  />
                  {formattedDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      <time dateTime={new Date(article.publishedAt!).toISOString()}>
                        {formattedDate}
                      </time>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {formatNumberForLocale(tr.readingTimeMinutes, lang)} {ui.readingTime}
                  </span>
                </div>

                <ShareArticleButton locale={lang} title={tr.title} />
              </div>
            </header>

            {article.featuredImage && (
              <figure className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.featuredImage.url}
                  alt={
                    lang === "ne"
                      ? article.featuredImage.altTextNe || tr.title
                      : article.featuredImage.altTextEn || tr.title
                  }
                  className="aspect-[16/9] w-full object-cover"
                />
                {(article.featuredImage.altTextNe || article.featuredImage.altTextEn) && (
                  <figcaption className="border-t border-[var(--color-border)] px-3.5 py-2 text-xs text-[var(--color-text-muted)]">
                    {lang === "ne"
                      ? article.featuredImage.altTextNe || article.featuredImage.altTextEn
                      : article.featuredImage.altTextEn || article.featuredImage.altTextNe}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Sanitized Editorial HTML Content */}
            <div className="article-prose" dangerouslySetInnerHTML={{ __html: tr.content }} />

            {/* YouTube Video Embeds */}
            {youtubeEmbeds.length > 0 && (
              <section className="space-y-4 border-t border-[var(--color-border)] pt-6">
                <h2 className="text-lg font-bold text-[var(--color-text-primary)]">{ui.videos}</h2>
                <div className="space-y-5">
                  {youtubeEmbeds.map((vid) => (
                    <div key={vid.videoId} className="space-y-2">
                      <div className="aspect-video overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-black">
                        <iframe
                          src={buildYoutubeEmbedUrl(vid.videoId)}
                          title={lang === "ne" ? vid.titleNe || tr.title : vid.titleEn || tr.title}
                          loading="lazy"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="h-full w-full border-0"
                        />
                      </div>
                      {(vid.titleNe || vid.titleEn) && (
                        <p className="text-xs text-[var(--color-text-muted)]">
                          {lang === "ne" ? vid.titleNe || vid.titleEn : vid.titleEn || vid.titleNe}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Photo Gallery */}
            {article.gallery.length > 0 && (
              <section className="space-y-4 border-t border-[var(--color-border)] pt-6">
                <h2 className="text-lg font-bold text-[var(--color-text-primary)]">{ui.gallery}</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {article.gallery.map((g) => (
                    <figure
                      key={g.id}
                      className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={g.media.url}
                        alt={
                          lang === "ne"
                            ? g.captionNe || g.media.altTextNe || tr.title
                            : g.captionEn || g.media.altTextEn || tr.title
                        }
                        loading="lazy"
                        className="h-56 w-full object-cover"
                      />
                      {(g.captionNe || g.captionEn) && (
                        <figcaption className="bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-text-secondary)]">
                          {lang === "ne" ? g.captionNe || g.captionEn : g.captionEn || g.captionNe}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* Tags */}
            {article.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-5">
                {article.tags.map(({ tag }) => (
                  <Link
                    key={tag.id}
                    href={`/${lang}/search?q=${encodeURIComponent(
                      lang === "ne" ? tag.nameNe : tag.nameEn
                    )}`}
                    className="mds-interactive rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  >
                    #{lang === "ne" ? tag.nameNe : tag.nameEn}
                  </Link>
                ))}
              </div>
            )}

            {/* Author Box */}
            <AuthorInformation
              locale={lang}
              slug={article.author.slug}
              name={authorName}
              role={authorRole}
              bio={authorBio}
              avatarUrl={article.author.avatarMedia?.url}
            />
          </article>

          {/* Sticky Editorial Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              {/* Quick Nepal Utilities Card */}
              <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-3">
                <h2 className="border-b border-[var(--color-border)] pb-2 text-xs font-bold uppercase tracking-wide text-[var(--color-text-primary)]">
                  {lang === "ne" ? "उपयोगी सेवाहरू" : "Nepal Utilities"}
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/${lang}/weather`}
                    className="mds-interactive mds-press flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-xs font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  >
                    <CloudSun className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                    <span>{ui.weather}</span>
                  </Link>
                  <Link
                    href={`/${lang}/patro`}
                    className="mds-interactive mds-press flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-xs font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  >
                    <CalendarDays className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                    <span>{ui.patro}</span>
                  </Link>
                </div>
              </div>

              {/* Latest Posts Sidebar List */}
              {sidebarLatest.length > 0 && (
                <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                  <h2 className="mb-3 border-b border-[var(--color-border)] pb-2 text-xs font-bold uppercase tracking-wide text-[var(--color-text-primary)]">
                    {ui.latest}
                  </h2>
                  <div className="divide-y divide-[var(--color-border)]">
                    {sidebarLatest.map((item) => (
                      <article key={item.id} className="py-3 first:pt-0 last:pb-0">
                        <div className="text-[11px] font-semibold text-[var(--color-primary)]">
                          {item.categoryName}
                        </div>
                        <h3 className="mt-0.5 text-sm font-bold leading-snug text-[var(--color-text-primary)] hover:text-[var(--color-primary)]">
                          <Link href={`/${lang}/articles/${item.slug}`}>{item.title}</Link>
                        </h3>
                        <div className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                          {formatNumberForLocale(item.readingTimeMinutes, lang)} {ui.readingTime}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Related Articles */}
        {relatedCards.length > 0 && (
          <section className="space-y-4 border-t border-[var(--color-border)] pt-8">
            <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
              {ui.relatedArticles}
            </h2>
            <ArticleGrid locale={lang} articles={relatedCards} />
          </section>
        )}
      </div>
    </>
  );
}
