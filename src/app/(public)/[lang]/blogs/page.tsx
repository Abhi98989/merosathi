import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getUiStrings, isValidLocale, localeToLanguage } from "@/lib/i18n";
import { listPublishedArticles } from "@/modules/articles/service";
import { listCategories } from "@/modules/categories/service";
import { mapArticleToCard } from "@/modules/articles/mapper";
import { buildPageMetadata } from "@/modules/seo/service";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ArticleGrid } from "@/components/editorial/ArticleGrid";
import { Pagination } from "@/components/controls/Pagination";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isValidLocale(lang)) return {};
  return buildPageMetadata({
    locale: lang,
    title: lang === "ne" ? "सबै लेखहरू" : "All Blogs & Guides",
    description:
      lang === "ne"
        ? "मेरो डिजिटल साथीमा प्रकाशित शिक्षा, स्वास्थ्य, यात्रा, पर्यटन र नेपाल जानकारीका सबै लेखहरू।"
        : "Browse every bilingual article and practical guide published on Mero Digital Sathi.",
    pathname: `/${lang}/blogs`,
    alternates: { ne: "/ne/blogs", en: "/en/blogs" },
  });
}

export default async function AllBlogsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) notFound();

  const language = localeToLanguage(lang);
  const ui = getUiStrings(lang);
  const sp = await searchParams;
  const activeCategory = sp.category?.trim() || undefined;
  const page = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);
  const limit = 12;

  const [rawCategories, { items, total }] = await Promise.all([
    listCategories(true),
    listPublishedArticles({
      language,
      page,
      limit,
      categorySlug: activeCategory,
    }),
  ]);

  const categories = rawCategories
    .map((c) => {
      const tr = c.translations.find((t) => t.language === language) ?? c.translations[0];
      return tr ? { name: tr.name, slug: tr.slug } : null;
    })
    .filter((c): c is { name: string; slug: string } => c !== null);

  const cards = items
    .map((a) => mapArticleToCard(a, lang))
    .filter((c): c is NonNullable<typeof c> => c !== null);

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: ui.home, href: `/${lang}` },
          { label: lang === "ne" ? "सबै लेखहरू" : "All Blogs" },
        ]}
      />

      <header className="space-y-4 border-b border-[var(--color-border)] pb-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
              {lang === "ne" ? "सबै प्रकाशित लेखहरू" : "All Written Blogs"}
            </h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {lang === "ne"
                ? `कुल ${total} वटा प्रमाणित लेखहरू`
                : `${total} published guides and articles`}
            </p>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/${lang}/blogs`}
            className={`mds-interactive mds-press rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              !activeCategory
                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"
            }`}
          >
            {lang === "ne" ? "सबै" : "All"}
          </Link>
          {categories.map((cat) => {
            const active = activeCategory === cat.slug;
            return (
              <Link
                key={cat.slug}
                href={`/${lang}/blogs?category=${encodeURIComponent(cat.slug)}`}
                className={`mds-interactive mds-press rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                  active
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>
      </header>

      <ArticleGrid locale={lang} articles={cards} />

      <Pagination
        locale={lang}
        basePath={`/${lang}/blogs`}
        currentPage={page}
        totalPages={Math.ceil(total / limit)}
        extraQuery={activeCategory ? `category=${encodeURIComponent(activeCategory)}` : ""}
      />
    </div>
  );
}
