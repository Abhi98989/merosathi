import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getUiStrings, isValidLocale, localeToLanguage } from "@/lib/i18n";
import { listPublishedArticles } from "@/modules/articles/service";
import { mapArticleToCard } from "@/modules/articles/mapper";
import { getWebsiteSettings } from "@/modules/website-settings/service";
import { getDistrictWeather } from "@/modules/weather/service";
import { getPatroMonthView } from "@/modules/nepali-calendar/service";
import { buildPageMetadata } from "@/modules/seo/service";
import { FeaturedArticle } from "@/components/editorial/FeaturedArticle";
import { ArticleGrid } from "@/components/editorial/ArticleGrid";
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
    listPublishedArticles({ language, page: 1, limit: 9 }),
    getPatroMonthView(),
  ]);

  const initialWeather = await getDistrictWeather(settings.defaultWeatherDistrict).catch(() => null);

  const featuredCard = featuredRes.items[0]
    ? mapArticleToCard(featuredRes.items[0], lang)
    : null;
  const latestCards = latestRes.items
    .map((a) => mapArticleToCard(a, lang))
    .filter((c): c is NonNullable<typeof c> => c !== null && c.id !== featuredCard?.id);

  return (
    <div className="space-y-10">
      {featuredCard && <FeaturedArticle locale={lang} article={featuredCard} />}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="flex items-center gap-2 border-b-2 border-[var(--color-border)] pb-2">
            <span className="inline-block h-5 w-1 bg-[var(--color-accent)]" />
            <h1 className="text-xl font-bold tracking-tight">{ui.latest}</h1>
          </div>
          <ArticleGrid locale={lang} articles={latestCards} />
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <WeatherWidget
            locale={lang}
            initialDistrict={settings.defaultWeatherDistrict}
            initialData={initialWeather}
            compact
          />
          <NepaliCalendar locale={lang} initialView={patroView} compact />
        </aside>
      </div>
    </div>
  );
}
