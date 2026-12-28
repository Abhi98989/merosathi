import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getUiStrings, isValidLocale } from "@/lib/i18n";
import { buildPageMetadata } from "@/modules/seo/service";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isValidLocale(lang)) return {};
  return buildPageMetadata({
    locale: lang,
    title: lang === "ne" ? "हाम्रो बारेमा" : "About Us",
    description:
      lang === "ne"
        ? "मेरो डिजिटल साथी — नेपालबाट सुरु, विश्वभरका लागि। विश्वसनीय द्विभाषी नेपाली सूचना प्लेटफर्म।"
        : "About Mero Digital Sathi — Digital Nepal, Stronger Nepal. Nepal's calm, verified bilingual editorial platform.",
    pathname: `/${lang}/about`,
    alternates: { ne: "/ne/about", en: "/en/about" },
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) notFound();

  const ui = getUiStrings(lang);

  const values =
    lang === "ne"
      ? [
          {
            num: "०१",
            title: "प्रमाणित र सरल सामग्री",
            desc: "हरेक लेख नेपाली र अंग्रेजी दुवै भाषामा छुट्टाछुट्टै मौलिक रूपमा तयार पारिन्छ, जसले अनावश्यक भ्रम हटाउँछ।",
          },
          {
            num: "०२",
            title: "दैनिक उपयोगी नेपाल सेवा",
            desc: "७७ वटै जिल्लाको प्रत्यक्ष मौसम नक्सा र आधिकारिक राजपत्रमा आधारित नेपाली पात्रो एकै ठाउँमा।",
          },
          {
            num: "०३",
            title: "पाठक–केन्द्रित शान्त अनुभव",
            desc: "छिटो खुल्ने, सफा डिजाइन र मोबाइल–मैत्री संरचना जसले पढाइमा मात्र ध्यान केन्द्रित गर्छ।",
          },
        ]
      : [
          {
            num: "01",
            title: "Verified, Independent Bilingual Writing",
            desc: "Every Nepali and English guide is authored separately with clarity, structure, and practical usefulness.",
          },
          {
            num: "02",
            title: "Everyday Nepal Utilities Built In",
            desc: "Live 77-district Nepal Weather Map and verified Rajpatra Nepali Patro integrated alongside our editorial library.",
          },
          {
            num: "03",
            title: "Calm, Distraction-Free Reading",
            desc: "Fast loading, refined typography, and mobile-first layout crafted for readers in Nepal and across the diaspora.",
          },
        ];

  const stats =
    lang === "ne"
      ? [
          { value: "७७", label: "जिल्ला मौसम नक्सा" },
          { value: "२", label: "भाषा (नेपाली र अंग्रेजी)" },
          { value: "२०८३", label: "आधिकारिक नेपाली पात्रो" },
          { value: "५+", label: "मुख्य ज्ञान विधाहरू" },
        ]
      : [
          { value: "77", label: "Districts Live Weather" },
          { value: "2", label: "Bilingual Editions" },
          { value: "2083", label: "Rajpatra Nepali Patro" },
          { value: "5+", label: "Core Editorial Pillars" },
        ];

  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: ui.home, href: `/${lang}` },
          { label: lang === "ne" ? "हाम्रो बारेमा" : "About Us" },
        ]}
      />

      {/* Luxury Editorial Hero */}
      <section className="rounded-[var(--radius-sm)] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-6 sm:p-10">
        <div className="max-w-3xl space-y-4">
          <div className="text-xs font-bold uppercase tracking-widest text-[var(--color-primary)]">
            {lang === "ne" ? "डिजिटल नेपाल · सशक्त नेपाल" : "Digital Nepal · Stronger Nepal"}
          </div>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[var(--color-text-primary)] sm:text-4xl">
            {lang === "ne"
              ? "नेपालबाट सुरु, विश्वभरका लागि — सबैका लागि, एकै डिजिटल साथी"
              : "Born in Nepal, Built for Everyone — Mero Digital Sathi"}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            {lang === "ne"
              ? "मेरो डिजिटल साथी शिक्षा, स्वास्थ्य, यात्रा, पर्यटन, नागरिक जानकारी, ७७ जिल्लाको मौसम र नेपाली पात्रोलाई एउटै भरपर्दो, सफा र आधुनिक डिजिटल प्लेटफर्ममा प्रस्तुत गर्ने स्वतन्त्र नेपाली ब्लग तथा सूचना पोर्टल हो।"
              : "Mero Digital Sathi is an independent bilingual Nepali information platform dedicated to practical guides on education, health, travel, tourism, civic services, 77-district weather, and the Nepali Patro."}
          </p>
        </div>

        {/* Clean Metrics Strip */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[var(--color-border)] pt-6 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="text-2xl font-extrabold text-[var(--color-primary)]">{s.value}</div>
              <div className="mt-0.5 text-xs text-[var(--color-text-muted)]">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial Principles */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold tracking-tight text-[var(--color-text-primary)]">
          {lang === "ne" ? "हाम्रो सम्पादकीय प्रतिबद्धता" : "Our Editorial Principles"}
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {values.map((v) => (
            <div
              key={v.num}
              className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
            >
              <div className="font-mono text-xs font-bold text-[var(--color-primary)]">{v.num}</div>
              <h3 className="mt-2 text-base font-bold text-[var(--color-text-primary)]">
                {v.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                {v.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Founder Note — Arjun Sharma */}
      <section className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/founder-arjun-sharma.png"
            alt={lang === "ne" ? "अर्जुन शर्मा — संस्थापक, मेरो डिजिटल साथी" : "Arjun Sharma — Founder, Mero Digital Sathi"}
            className="h-24 w-24 shrink-0 rounded-full border-2 border-[var(--color-accent)] object-cover sm:h-28 sm:w-28"
          />
          <div className="flex-1 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
              {lang === "ne" ? "संस्थापक · मेरो डिजिटल साथी" : "Founder · Mero Digital Sathi"}
            </div>
            <h2 className="text-xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
              {lang === "ne" ? "अर्जुन शर्मा" : "Arjun Sharma"}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {lang === "ne"
                ? "हरेक नेपाली नागरिक र विद्यार्थीलाई दैनिक आवश्यक पर्ने सही जानकारी खोज्न दर्जनौं वेबसाइट धाउनु नपरोस् भन्ने सोचका साथ मेरो डिजिटल साथी निर्माण गरिएको हो।"
                : "Mero Digital Sathi was founded with one simple belief: finding reliable Nepali guides, district weather, and official Patro dates should feel effortless, calm, and trustworthy."}
            </p>
          </div>
          <div className="flex shrink-0 gap-2.5">
            <Link
              href={`/${lang}/blogs`}
              className="mds-interactive mds-press rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)]"
            >
              {lang === "ne" ? "सबै लेख पढ्नुहोस्" : "Read All Blogs"}
            </Link>
            <Link
              href={`/${lang}/contact`}
              className="mds-interactive mds-press rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-4 py-2 text-xs font-bold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              {lang === "ne" ? "सम्पर्क गर्नुहोस्" : "Contact Us"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
