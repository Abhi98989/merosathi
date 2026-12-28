import { notFound } from "next/navigation";
import { isValidLocale, localeToLanguage } from "@/lib/i18n";
import { listCategories } from "@/modules/categories/service";
import { getWebsiteSettings } from "@/modules/website-settings/service";
import { convertAdToBs } from "@/modules/nepali-calendar/service";
import { buildOrganizationJsonLd } from "@/modules/seo/service";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { ExploreProvider } from "@/components/layout/ExploreDrawer";
import { PageTransition } from "@/components/layout/PageTransition";
import { ScrollToTopButton } from "@/components/controls/ScrollToTopButton";

export const revalidate = 60;

export default async function PublicLocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) notFound();

  const language = localeToLanguage(lang);
  const [settings, rawCategories] = await Promise.all([
    getWebsiteSettings(),
    listCategories(true),
  ]);

  const categories = rawCategories
    .map((c) => {
      const tr = c.translations.find((t) => t.language === language) ?? c.translations[0];
      return tr ? { name: tr.name, slug: tr.slug } : null;
    })
    .filter((c): c is { name: string; slug: string } => c !== null);

  const today = convertAdToBs(new Date());
  const todayLabel =
    lang === "ne"
      ? `वि.सं. ${today.bsFormattedNe}, ${today.weekdayNe}`
      : `${today.bsFormattedEn} · ${today.weekdayEn}, ${today.adFormatted}`;

  const siteName = lang === "ne" ? settings.siteNameNe : settings.siteNameEn;
  const tagline = lang === "ne" ? settings.taglineNe : settings.taglineEn;
  const address = lang === "ne" ? settings.addressNe : settings.addressEn;
  const orgJsonLd = buildOrganizationJsonLd(siteName);

  return (
    <div lang={lang} className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <ExploreProvider locale={lang} categories={categories}>
        <Header
          locale={lang}
          siteName={siteName}
          tagline={tagline}
          categories={categories}
          todayLabel={todayLabel}
        />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:py-8 lg:pb-8">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer
          locale={lang}
          siteName={siteName}
          categories={categories}
          contactEmail={settings.contactEmail}
          contactPhone={settings.contactPhone}
          address={address}
        />
        <ScrollToTopButton locale={lang} />
        <MobileBottomNav locale={lang} />
      </ExploreProvider>
    </div>
  );
}
