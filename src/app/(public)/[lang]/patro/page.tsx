import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getUiStrings, isValidLocale } from "@/lib/i18n";
import { getPatroMonthView } from "@/modules/nepali-calendar/service";
import { buildPageMetadata } from "@/modules/seo/service";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { NepaliCalendar } from "@/components/widgets/NepaliCalendar";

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
    title: lang === "ne" ? "नेपाली पात्रो (वि.सं. र ई.सं.)" : "Nepali Patro — BS & AD Calendar",
    description:
      lang === "ne"
        ? "आजको नेपाली मिति, विक्रम संवत् पात्रो, अंग्रेजी मिति तथा प्रमुख चाडपर्व र सार्वजनिक बिदाहरू।"
        : "Accurate Bikram Sambat (BS) and Gregorian (AD) Nepali calendar with festivals and public holidays.",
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
  const view = await getPatroMonthView();

  return (
    <div className="mds-fade-in space-y-6">
      <Breadcrumbs
        items={[
          { label: ui.home, href: `/${lang}` },
          { label: ui.patro },
        ]}
      />

      <header className="border-b-2 border-[var(--color-border)] pb-4">
        <h1 className="text-2xl font-bold sm:text-3xl">{ui.patro}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          {lang === "ne"
            ? "विश्वसनीय विक्रम संवत् (BS) र ईस्वी संवत् (AD) पात्रो, चाडपर्व र बिदा विवरण।"
            : "Verified Bikram Sambat (BS) and Gregorian (AD) calendar with managed Nepali festivals and holidays."}
        </p>
      </header>

      <div className="max-w-3xl">
        <NepaliCalendar locale={lang} initialView={view} />
      </div>
    </div>
  );
}
