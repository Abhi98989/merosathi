import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getUiStrings, isValidLocale } from "@/lib/i18n";
import { getPatroMonthView } from "@/modules/nepali-calendar/service";
import { getWebsiteSettings } from "@/modules/website-settings/service";
import { getDistrictWeather } from "@/modules/weather/service";
import { buildPageMetadata } from "@/modules/seo/service";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { NepaliCalendar } from "@/components/widgets/NepaliCalendar";
import { WeatherWidget } from "@/components/widgets/WeatherWidget";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isValidLocale(lang)) return {};
  return buildPageMetadata({
    locale: lang,
    title:
      lang === "ne"
        ? "नेपाली पात्रो र ७७ जिल्लाको मौसम"
        : "Nepali Patro & 77-District Nepal Weather",
    description:
      lang === "ne"
        ? "आजको नेपाली मिति, पञ्चाङ्ग, नेपाल सरकारका बिदा, शुभ साइत र ७७ वटै जिल्लाको प्रत्यक्ष मौसम एकै ठाउँमा।"
        : "Verified Bikram Sambat Nepali Patro, Rajpatra holidays, Shubha Sait, and live 77-district Nepal weather in one place.",
    pathname: `/${lang}/patro`,
    alternates: { ne: "/ne/patro", en: "/en/patro" },
  });
}

export default async function PatroPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) notFound();

  const ui = getUiStrings(lang);
  const [view, settings] = await Promise.all([getPatroMonthView(), getWebsiteSettings()]);
  const initialWeather = await getDistrictWeather(settings.defaultWeatherDistrict).catch(() => null);

  return (
    <div className="space-y-8">
      <Breadcrumbs
        items={[
          { label: ui.home, href: `/${lang}` },
          { label: ui.patro },
        ]}
      />

      <header className="border-b border-[var(--color-border)] pb-4">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{ui.patro}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          {lang === "ne"
            ? "विक्रम संवत् पात्रो, पञ्चाङ्ग, आधिकारिक बिदा, शुभ साइत तथा ७७ जिल्लाको प्रत्यक्ष मौसम विवरण।"
            : "Bikram Sambat calendar, daily Panchanga, official holidays, Shubha Sait, synced with live 77-district Nepal weather."}
        </p>
      </header>

      <NepaliCalendar locale={lang} initialView={view} />

      {/* Synced Live 77-District Nepal Weather inside Patro */}
      <section className="space-y-3 border-t border-[var(--color-border)] pt-6">
        <h2 className="text-base font-extrabold tracking-tight text-[var(--color-text-primary)]">
          {lang === "ne" ? "आजको मौसम (७७ जिल्ला)" : "Today's Nepal Weather (77 Districts)"}
        </h2>
        <WeatherWidget
          locale={lang}
          initialDistrict={settings.defaultWeatherDistrict}
          initialData={initialWeather}
        />
      </section>
    </div>
  );
}
