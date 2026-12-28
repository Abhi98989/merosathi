import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Phone, Mail, Globe, MapPin, MessageCircle } from "lucide-react";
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
    title: lang === "ne" ? "सम्पर्क" : "Contact Us",
    description:
      lang === "ne"
        ? "मेरो डिजिटल साथीसँग प्रत्यक्ष सम्पर्क — फोन, व्हाट्सएप र इमेल विवरण।"
        : "Reach Mero Digital Sathi directly via phone, WhatsApp, or email.",
    pathname: `/${lang}/contact`,
    alternates: { ne: "/ne/contact", en: "/en/contact" },
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) notFound();

  const ui = getUiStrings(lang);

  const channels = [
    {
      label: lang === "ne" ? "फोन सम्पर्क" : "Phone",
      value: "+977-9856012911",
      hint: lang === "ne" ? "आइतबार – शुक्रबार, बिहान १० – बेलुका ५" : "Sun – Fri, 10:00 AM – 5:00 PM NPT",
      href: "tel:+9779856012911",
      icon: Phone,
    },
    {
      label: "WhatsApp",
      value: "+977-9856012911",
      hint: lang === "ne" ? "सिधा सन्देश पठाउनुहोस्" : "Direct message on WhatsApp",
      href: "https://wa.me/9779856012911",
      external: true,
      icon: MessageCircle,
    },
    {
      label: lang === "ne" ? "इमेल" : "Email",
      value: "info@merodigitalsathi.com",
      hint: lang === "ne" ? "सम्पादकीय सुझाव र सहकार्यका लागि" : "Editorial inquiries & partnerships",
      href: "mailto:info@merodigitalsathi.com",
      icon: Mail,
    },
    {
      label: lang === "ne" ? "ठेगाना / वेबसाइट" : "Location & Web",
      value: "merodigitalsathi.com",
      hint: lang === "ne" ? "नेपाल" : "Nepal",
      href: "https://merodigitalsathi.com",
      external: true,
      icon: Globe,
    },
  ];

  return (
    <div className="space-y-8">
      <Breadcrumbs
        items={[
          { label: ui.home, href: `/${lang}` },
          { label: lang === "ne" ? "सम्पर्क" : "Contact Us" },
        ]}
      />

      <header className="max-w-2xl space-y-2 border-b border-[var(--color-border)] pb-5">
        <div className="text-xs font-bold uppercase tracking-widest text-[var(--color-primary)]">
          {lang === "ne" ? "सिधा सम्पर्क" : "Get in Touch"}
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--color-text-primary)] sm:text-4xl">
          {lang === "ne" ? "मेरो डिजिटल साथीसँग सम्पर्क गर्नुहोस्" : "Contact Mero Digital Sathi"}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
          {lang === "ne"
            ? "लेख सुझाव, त्रुटि सुधार, विज्ञापन वा सहकार्यका लागि तलका माध्यमबाट सिधै सम्पर्क गर्न सक्नुहुन्छ।"
            : "Have a topic suggestion, correction, or collaboration inquiry? Reach our editorial desk directly through any channel below."}
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        {channels.map((c) => {
          const Icon = c.icon;
          return (
            <a
              key={c.label}
              href={c.href}
              {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="mds-interactive mds-press group flex items-start gap-4 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] p-6 hover:border-[var(--color-primary)]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                  {c.label}
                </div>
                <div className="mt-1 text-base font-bold text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)]">
                  {c.value}
                </div>
                <div className="mt-1 text-xs text-[var(--color-text-secondary)]">{c.hint}</div>
              </div>
            </a>
          );
        })}
      </section>

      <section className="rounded-[var(--radius-sm)] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-surface)] p-6">
        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-primary)]" />
          <div className="space-y-1 text-sm">
            <h2 className="font-bold text-[var(--color-text-primary)]">
              {lang === "ne" ? "नेपालबाट सञ्चालित स्वतन्त्र प्लेटफर्म" : "Operating from Nepal"}
            </h2>
            <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
              {lang === "ne"
                ? "तुरुन्त प्रतिक्रियाका लागि व्हाट्सएप (+977-9856012911) वा इमेल (info@merodigitalsathi.com) प्रयोग गर्नुहोस्।"
                : "For fastest response on editorial tips or partnerships, message us directly on WhatsApp (+977-9856012911) or email info@merodigitalsathi.com."}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
