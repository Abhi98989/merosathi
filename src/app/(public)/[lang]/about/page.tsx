import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone, Mail, Globe, MapPin, CalendarDays, CloudSun, BookOpen } from "lucide-react";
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
    title: lang === "ne" ? "हाम्रो बारेमा र सम्पर्क" : "About & Contact",
    description:
      lang === "ne"
        ? "मेरो डिजिटल साथी — नेपालबाट सुरु, विश्वभरका लागि। शिक्षा, स्वास्थ्य, यात्रा, पर्यटन, ७७ जिल्लाको मौसम र नेपाली पात्रो।"
        : "About Mero Digital Sathi — Digital Nepal, Stronger Nepal. Bilingual guides, 77-district weather, and Nepali Patro.",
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

  const pillars =
    lang === "ne"
      ? [
          {
            title: "नेपाली पात्रो",
            desc: "वि.सं. र ई.सं. मिति, नेपाल सरकारका आधिकारिक बिदा, शुभ साइत र पञ्चाङ्ग।",
            href: "/ne/patro",
            icon: CalendarDays,
          },
          {
            title: "७७ जिल्लाको मौसम",
            desc: "नेपालका सातै प्रदेश र ७७ वटै जिल्लाको प्रत्यक्ष मौसम नक्सा र तापक्रम।",
            href: "/ne/weather",
            icon: CloudSun,
          },
          {
            title: "विश्वसनीय लेखहरू",
            desc: "शिक्षा, स्वास्थ्य, यात्रा, पर्यटन र नागरिक सेवामा केन्द्रित द्विभाषी ब्लग।",
            href: "/ne/categories/siksha",
            icon: BookOpen,
          },
        ]
      : [
          {
            title: "Nepali Patro",
            desc: "Verified BS & AD dates, Nepal Government Rajpatra holidays, Shubha Sait, and Panchanga.",
            href: "/en/patro",
            icon: CalendarDays,
          },
          {
            title: "77-District Weather",
            desc: "Interactive Nepal map with live cached weather across all 7 provinces and 77 districts.",
            href: "/en/weather",
            icon: CloudSun,
          },
          {
            title: "Editorial Guides",
            desc: "Manually curated Nepali and English articles on education, health, travel, and tourism.",
            href: "/en/categories/education",
            icon: BookOpen,
          },
        ];

  return (
    <div className="space-y-8">
      <Breadcrumbs
        items={[
          { label: ui.home, href: `/${lang}` },
          { label: lang === "ne" ? "हाम्रो बारेमा" : "About & Contact" },
        ]}
      />

      {/* Editorial Mission & Founder Header */}
      <section className="rounded-[var(--radius-sm)] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-6 sm:p-8">
        <div className="max-w-3xl space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
            {lang === "ne" ? "डिजिटल नेपाल, सशक्त नेपाल" : "Digital Nepal, Stronger Nepal"}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
            {lang === "ne"
              ? "नेपालबाट सुरु, विश्वभरका लागि — सबैका लागि, एकै डिजिटल साथी"
              : "Started in Nepal, Built for Everyone — Mero Digital Sathi"}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            {lang === "ne"
              ? "मेरो डिजिटल साथी नेपाली र अंग्रेजी दुवै भाषामा भरपर्दो जानकारी, शिक्षा, स्वास्थ्य, यात्रा, पर्यटन, ७७ जिल्लाको मौसम र नेपाली पात्रोलाई एउटै सरल र सफा प्लेटफर्ममा उपलब्ध गराउने उद्देश्यले सुरु गरिएको हो।"
              : "Mero Digital Sathi brings together reliable bilingual guides on education, health, travel, tourism, live 77-district Nepal weather, and the Nepali Patro in one calm, dependable digital platform."}
          </p>
        </div>
      </section>

      {/* Core Platform Pillars */}
      <section className="grid gap-4 md:grid-cols-3">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <Link
              key={p.title}
              href={p.href}
              className="mds-interactive mds-press rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 hover:border-[var(--color-primary)]"
            >
              <Icon className="h-5 w-5 text-[var(--color-primary)]" />
              <h2 className="mt-3 text-base font-bold text-[var(--color-text-primary)]">
                {p.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                {p.desc}
              </p>
            </Link>
          );
        })}
      </section>

      {/* Founder & Direct Contact Card */}
      <section className="grid gap-6 md:grid-cols-12">
        <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] p-6 md:col-span-6">
          <h2 className="border-b border-[var(--color-border)] pb-2.5 text-sm font-bold text-[var(--color-text-primary)]">
            {lang === "ne" ? "संस्थापक र दृष्टिकोण" : "Founder & Editorial Vision"}
          </h2>
          <div className="mt-4 flex items-start gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo.png"
              alt="Mero Digital Sathi"
              className="h-14 w-14 shrink-0 rounded-full border border-[var(--color-border)] object-contain p-1"
            />
            <div className="space-y-1.5 text-sm">
              <div className="font-bold text-[var(--color-text-primary)]">
                {lang === "ne" ? "संस्थापक — मेरो डिजिटल साथी" : "Founder — Mero Digital Sathi"}
              </div>
              <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                {lang === "ne"
                  ? "सही र प्रमाणित नेपाली सूचना सबैको पहुँचमा पुर्‍याउँदै प्रविधिमैत्री र जानकार नेपाल निर्माणमा योगदान पुर्‍याउने हाम्रो प्रतिबद्धता हो।"
                  : "Committed to making verified Nepali and English practical information accessible, fast, and easy to read for readers in Nepal and abroad."}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] p-6 md:col-span-6">
          <h2 className="border-b border-[var(--color-border)] pb-2.5 text-sm font-bold text-[var(--color-text-primary)]">
            {lang === "ne" ? "सम्पर्क विवरण" : "Contact Information"}
          </h2>
          <ul className="mt-4 space-y-3 text-xs text-[var(--color-text-secondary)]">
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[var(--color-primary)]" />
              <a href="tel:+9779856012911" className="font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-primary)]">
                +977-9856012911
              </a>
              <span className="text-[var(--color-text-muted)]">·</span>
              <a
                href="https://wa.me/9779856012911"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--color-primary)] hover:underline"
              >
                WhatsApp
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[var(--color-primary)]" />
              <a href="mailto:info@merodigitalsathi.com" className="hover:text-[var(--color-primary)] hover:underline">
                info@merodigitalsathi.com
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-[var(--color-primary)]" />
              <span>merodigitalsathi.com</span>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-[var(--color-primary)]" />
              <span>{lang === "ne" ? "नेपाल" : "Nepal"}</span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
