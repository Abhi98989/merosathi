import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatNumberForLocale, getUiStrings, isValidLocale, localeToLanguage } from "@/lib/i18n";
import { listPublishedArticles } from "@/modules/articles/service";
import { mapArticleToCard } from "@/modules/articles/mapper";
import { getWebsiteSettings } from "@/modules/website-settings/service";
import { getDistrictWeather } from "@/modules/weather/service";
import { getPatroMonthView } from "@/modules/nepali-calendar/service";
import { buildPageMetadata } from "@/modules/seo/service";
import { WeatherWidget } from "@/components/widgets/WeatherWidget";
import { NepaliCalendar } from "@/components/widgets/NepaliCalendar";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isValidLocale(lang)) return {};
  const settings = await getWebsiteSettings();
  const title = lang === "ne" ? settings.siteNameNe : settings.siteNameEn;
  const description =
    (lang === "ne" ? settings.descriptionNe : settings.descriptionEn) ||
    (lang === "ne" ? settings.taglineNe : settings.taglineEn);

  return buildPageMetadata({
    locale: lang,
    title,
    description,
    pathname: `/${lang}`,
    alternates: { ne: "/ne", en: "/en" },
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) notFound();

  const language = localeToLanguage(lang);
  const ui = getUiStrings(lang);

  const [settings, featuredRes, latestRes, patroView] = await Promise.all([
    getWebsiteSettings(),
    listPublishedArticles({ language, page: 1, limit: 1, featuredOnly: true }),
    listPublishedArticles({ language, page: 1, limit: 24 }),
    getPatroMonthView(),
  ]);

  const initialWeather = await getDistrictWeather(settings.defaultWeatherDistrict).catch(() => null);

  const heroRaw = featuredRes.items[0] ?? latestRes.items[0] ?? null;
  const heroCard = heroRaw ? mapArticleToCard(heroRaw, lang) : null;

  const otherCards = latestRes.items
    .filter((a) => a.id !== heroCard?.id)
    .map((a) => mapArticleToCard(a, lang))
    .filter((c): c is NonNullable<typeof c> => c !== null);

  const sideFeatures = otherCards.slice(0, 2);
  const eduArticles = otherCards.filter((a) => a.categorySlug === "siksha" || a.categorySlug === "education");
  const travelArticles = otherCards.filter(
    (a) =>
      a.categorySlug === "yatra" ||
      a.categorySlug === "travel" ||
      a.categorySlug === "paryatan" ||
      a.categorySlug === "tourism"
  );
  const healthInfoArticles = otherCards.filter(
    (a) =>
      a.categorySlug === "swasthya" ||
      a.categorySlug === "health" ||
      a.categorySlug === "nepal-jankari" ||
      a.categorySlug === "nepal-info"
  );

  const popularTopics =
    lang === "ne"
      ? ["डिजिटल नेपाल", "नेपाल पर्यटन", "शिक्षा", "स्वास्थ्य", "नेपाली पात्रो"]
      : ["Digital Nepal", "Nepal Tourism", "Education", "Health", "Nepali Patro"];

  return (
    <div className="mds-fade-in space-y-8">
      {/* 1. HERO EDITORIAL GRID */}
      {heroCard && (
        <section className="grid gap-6 lg:grid-cols-12">
          {/* Featured Lead Story */}
          <article className="group lg:col-span-8">
            <div className="mb-2.5 inline-flex items-center rounded-[var(--radius-sm)] bg-[#010f4e] px-2.5 py-1 text-xs font-bold text-[var(--color-accent)]">
              {lang === "ne" ? "विशेष लेख" : "Featured Post"}
            </div>

            <h1 className="text-2xl font-extrabold leading-snug tracking-tight text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)] sm:text-3xl">
              <Link href={`/${lang}/articles/${heroCard.slug}`}>{heroCard.title}</Link>
            </h1>

            {heroCard.imageUrl && (
              <Link
                href={`/${lang}/articles/${heroCard.slug}`}
                className="mt-4 block aspect-[16/9] overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroCard.imageUrl}
                  alt={heroCard.imageAlt || heroCard.title}
                  className="mds-img-zoom h-full w-full object-cover"
                />
              </Link>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-[var(--color-text-muted)]">
              <Link
                href={`/${lang}/authors/${heroCard.authorSlug}`}
                className="font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
              >
                {ui.byAuthor}: {heroCard.authorName}
              </Link>
              <span>·</span>
              <span>
                {formatNumberForLocale(heroCard.readingTimeMinutes, lang)} {ui.readingTime}
              </span>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
              {heroCard.excerpt}
            </p>
          </article>

          {/* Right Column: 2 Side Feature Cards */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            {sideFeatures.map((item) => (
              <article
                key={item.id}
                className="group mds-interactive flex gap-3.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 hover:border-[var(--color-primary)] lg:flex-col lg:gap-3"
              >
                {item.imageUrl && (
                  <Link
                    href={`/${lang}/articles/${item.slug}`}
                    className="block h-20 w-28 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg)] lg:h-auto lg:w-full lg:aspect-[16/9]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.imageAlt || item.title}
                      loading="lazy"
                      className="mds-img-zoom h-full w-full object-cover"
                    />
                  </Link>
                )}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="text-[11px] font-bold text-[var(--color-primary)]">
                    {item.categoryName}
                  </div>
                  <h2 className="line-clamp-2 text-sm font-bold leading-snug text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)]">
                    <Link href={`/${lang}/articles/${item.slug}`}>{item.title}</Link>
                  </h2>
                  <p className="hidden line-clamp-2 text-xs leading-relaxed text-[var(--color-text-secondary)] lg:block">
                    {item.excerpt}
                  </p>
                  <div className="pt-0.5 text-[11px] text-[var(--color-text-muted)]">
                    {item.authorName} · {formatNumberForLocale(item.readingTimeMinutes, lang)}{" "}
                    {ui.readingTime}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 2. NEPAL WEATHER (77 DISTRICTS) + NEPALI PATRO */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <WeatherWidget
            locale={lang}
            initialDistrict={settings.defaultWeatherDistrict}
            initialData={initialWeather}
            compact
          />
        </div>
        <div className="lg:col-span-5">
          <NepaliCalendar locale={lang} initialView={patroView} compact />
        </div>
      </section>

      {/* 3. CATEGORIES 3-COLUMN SECTION */}
      <section className="space-y-4 border-t border-[var(--color-border)] pt-6">
        <h2 className="text-base font-extrabold tracking-tight text-[var(--color-text-primary)]">
          {ui.categories}
        </h2>

        <div className="grid gap-6 md:grid-cols-3 md:divide-x md:divide-[var(--color-border)]">
          {/* Column 1: Education */}
          <div className="space-y-3 md:pr-5">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
              <span className="text-xs font-bold text-[var(--color-primary)]">
                {lang === "ne" ? "शिक्षा" : "Education"}
              </span>
              <Link
                href={`/${lang}/categories/${lang === "ne" ? "siksha" : "education"}`}
                className="text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:underline"
              >
                {lang === "ne" ? "सबै" : "View all"}
              </Link>
            </div>
            {(eduArticles.length > 0 ? eduArticles : otherCards.slice(0, 3)).slice(0, 3).map((a, idx) => (
              <article
                key={a.id}
                className={idx === 0 ? "group space-y-2.5 pb-2" : "border-t border-[var(--color-border)] pt-2.5"}
              >
                {idx === 0 && a.imageUrl && (
                  <Link
                    href={`/${lang}/articles/${a.slug}`}
                    className="block aspect-[16/9] overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={a.imageUrl}
                      alt={a.imageAlt || a.title}
                      loading="lazy"
                      className="mds-img-zoom h-full w-full object-cover"
                    />
                  </Link>
                )}
                <h3 className="text-sm font-bold leading-snug hover:text-[var(--color-primary)]">
                  <Link href={`/${lang}/articles/${a.slug}`}>{a.title}</Link>
                </h3>
                {idx === 0 && (
                  <p className="line-clamp-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    {a.excerpt}
                  </p>
                )}
              </article>
            ))}
          </div>

          {/* Column 2: Travel & Tourism */}
          <div className="space-y-3 md:px-5">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
              <span className="text-xs font-bold text-[var(--color-primary)]">
                {lang === "ne" ? "यात्रा र पर्यटन" : "Travel & Tourism"}
              </span>
              <Link
                href={`/${lang}/categories/${lang === "ne" ? "yatra" : "travel"}`}
                className="text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:underline"
              >
                {lang === "ne" ? "सबै" : "View all"}
              </Link>
            </div>
            {(travelArticles.length > 0 ? travelArticles : otherCards.slice(1, 4)).slice(0, 3).map((a, idx) => (
              <article
                key={a.id}
                className={idx === 0 ? "group space-y-2.5 pb-2" : "border-t border-[var(--color-border)] pt-2.5"}
              >
                {idx === 0 && a.imageUrl && (
                  <Link
                    href={`/${lang}/articles/${a.slug}`}
                    className="block aspect-[16/9] overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={a.imageUrl}
                      alt={a.imageAlt || a.title}
                      loading="lazy"
                      className="mds-img-zoom h-full w-full object-cover"
                    />
                  </Link>
                )}
                <h3 className="text-sm font-bold leading-snug hover:text-[var(--color-primary)]">
                  <Link href={`/${lang}/articles/${a.slug}`}>{a.title}</Link>
                </h3>
                {idx === 0 && (
                  <p className="line-clamp-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    {a.excerpt}
                  </p>
                )}
              </article>
            ))}
          </div>

          {/* Column 3: Health & Nepal Info */}
          <div className="space-y-3 md:pl-5">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
              <span className="text-xs font-bold text-[var(--color-primary)]">
                {lang === "ne" ? "स्वास्थ्य र जानकारी" : "Health & Info"}
              </span>
              <Link
                href={`/${lang}/categories/${lang === "ne" ? "swasthya" : "health"}`}
                className="text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:underline"
              >
                {lang === "ne" ? "सबै" : "View all"}
              </Link>
            </div>
            <div className="divide-y divide-[var(--color-border)]">
              {(healthInfoArticles.length > 0 ? healthInfoArticles : otherCards.slice(2, 6))
                .slice(0, 4)
                .map(
                (a) => (
                  <article key={a.id} className="py-3 first:pt-0">
                    <div className="text-[11px] font-semibold text-[var(--color-text-muted)]">
                      {a.categoryName}
                    </div>
                    <h3 className="mt-1 text-sm font-bold leading-snug hover:text-[var(--color-primary)]">
                      <Link href={`/${lang}/articles/${a.slug}`}>{a.title}</Link>
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                      {a.excerpt}
                    </p>
                  </article>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. POPULAR TOPICS STRIP */}
      <section className="flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-5">
        <span className="mr-1 text-xs font-bold text-[var(--color-text-muted)]">
          {lang === "ne" ? "लोकप्रिय विषयहरू:" : "Popular Topics:"}
        </span>
        {popularTopics.map((topic) => (
          <Link
            key={topic}
            href={`/${lang}/search?q=${encodeURIComponent(topic)}`}
            className="mds-interactive mds-press rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            #{topic}
          </Link>
        ))}
      </section>
    </div>
  );
}
