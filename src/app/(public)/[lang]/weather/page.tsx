import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getUiStrings, isValidLocale } from "@/lib/i18n";
import { NEPAL_77_DISTRICTS } from "@/modules/weather/districts-data";
import { getDistrictWeather } from "@/modules/weather/service";
import { buildPageMetadata } from "@/modules/seo/service";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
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
    title: lang === "ne" ? "नेपालका ७७ जिल्लाको मौसम" : "Nepal Weather — All 77 Districts",
    description:
      lang === "ne"
        ? "नेपालका सातै प्रदेश र ७७ वटै जिल्लाको अद्यावधिक तापक्रम र मौसम विवरण।"
        : "Current weather, temperature, humidity, and wind conditions across all 77 districts of Nepal.",
    pathname: `/${lang}/weather`,
    alternates: { ne: "/ne/weather", en: "/en/weather" },
  });
}

export default async function WeatherPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ district?: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) notFound();

  const ui = getUiStrings(lang);
  const sp = await searchParams;
  const district = sp.district || "kathmandu";
  const initialData = await getDistrictWeather(district).catch(() => null);

  const provinces = [1, 2, 3, 4, 5, 6, 7].map((num) => {
    const districts = NEPAL_77_DISTRICTS.filter((d) => d.provinceNumber === num);
    return {
      num,
      name:
        lang === "ne"
          ? `${districts[0]?.provinceNe ?? ""} प्रदेश`
          : `${districts[0]?.provinceEn ?? ""} Province`,
      districts,
    };
  });

  return (
    <div className="mds-fade-in space-y-8">
      <Breadcrumbs
        items={[
          { label: ui.home, href: `/${lang}` },
          { label: ui.allDistrictsWeather },
        ]}
      />

      <header className="border-b-2 border-[var(--color-border)] pb-4">
        <h1 className="text-2xl font-bold sm:text-3xl">{ui.allDistrictsWeather}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          {lang === "ne"
            ? "कुनै पनि जिल्ला छान्नुहोस् र अद्यावधिक मौसम विवरण हेर्नुहोस्।"
            : "Select any of Nepal's 77 districts across all 7 provinces to view live cached weather conditions."}
        </p>
      </header>

      <div className="max-w-4xl">
        <WeatherWidget locale={lang} initialDistrict={district} initialData={initialData} />
      </div>

      <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {provinces.map((p) => (
          <div
            key={p.num}
            className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
          >
            <h2 className="mb-3 border-b border-[var(--color-border)] pb-2 text-sm font-bold text-[var(--color-primary)]">
              {p.name} ({p.districts.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {p.districts.map((d) => (
                <a
                  key={d.code}
                  href={`/${lang}/weather?district=${d.code}`}
                  className={`rounded-[var(--radius-sm)] border px-2 py-1 text-xs ${
                    d.code === district
                      ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)] font-semibold text-[var(--color-primary)]"
                      : "border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"
                  }`}
                >
                  {lang === "ne" ? d.nameNe : d.nameEn}
                </a>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
