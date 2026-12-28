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
    title: lang === "ne" ? "हाम्रो बारेमा — अर्जुन शर्मा र मेरो डिजिटल साथी" : "About Us — Arjun Sharma & Mero Digital Sathi",
    description:
      lang === "ne"
        ? "नेपालबाट सुरु, विश्वभरका लागि — मेरो डिजिटल साथीको कथा, संस्थापक अर्जुन शर्मा र हाम्रो सम्पादकीय प्रतिबद्धता।"
        : "The story behind Mero Digital Sathi, founder Arjun Sharma, and our commitment to verified bilingual Nepali information.",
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

  const stats =
    lang === "ne"
      ? [
          { value: "७७", label: "जिल्ला प्रत्यक्ष मौसम नक्सा" },
          { value: "२", label: "भाषा (नेपाली र अंग्रेजी)" },
          { value: "२०८३", label: "राजपत्रमा आधारित पात्रो" },
          { value: "६", label: "प्रमुख ज्ञान तथा सेवा खण्ड" },
        ]
      : [
          { value: "77", label: "Districts Live Weather Map" },
          { value: "2", label: "Independent Bilingual Editions" },
          { value: "2083", label: "Rajpatra Nepali Patro" },
          { value: "6", label: "Core Knowledge & Utility Pillars" },
        ];

  const pillars =
    lang === "ne"
      ? [
          {
            title: "नेपाली पात्रो",
            desc: "वि.सं. र ई.सं. मिति, आधिकारिक सरकारी बिदा, पञ्चाङ्ग र शुभ साइत।",
            href: "/ne/patro",
            icon: "/brand/features/patro.svg",
          },
          {
            title: "७७ जिल्लाको मौसम",
            desc: "वास्तविक नेपाल नक्सामा सातै प्रदेश र ७७ जिल्लाको प्रत्यक्ष मौसम।",
            href: "/ne/weather",
            icon: "/brand/features/weather.svg",
          },
          {
            title: "स्वास्थ्य",
            desc: "परिवारका लागि व्यावहारिक स्वास्थ्य सचेतना, पोषण र सावधानी।",
            href: "/ne/categories/swasthya",
            icon: "/brand/features/health.svg",
          },
          {
            title: "शिक्षा",
            desc: "छात्रवृत्ति, लोकसेवा, कक्षा १२ पछिका मार्ग र सीप विकास।",
            href: "/ne/categories/siksha",
            icon: "/brand/features/education.svg",
          },
          {
            title: "पर्यटन",
            desc: "हिमाली पदयात्रा, सम्पदा स्थल र सांस्कृतिक भ्रमण गाइड।",
            href: "/ne/categories/paryatan",
            icon: "/brand/features/tourism.svg",
          },
          {
            title: "नेपाल भ्रमण",
            desc: "सडक, हवाई यात्रा र प्रदेशअनुसार गन्तव्य योजना।",
            href: "/ne/categories/yatra",
            icon: "/brand/features/explore-nepal.svg",
          },
        ]
      : [
          {
            title: "Nepali Patro",
            desc: "Verified BS & AD dates, Nepal Government holidays, Panchanga, and Shubha Sait.",
            href: "/en/patro",
            icon: "/brand/features/patro.svg",
          },
          {
            title: "77-District Weather",
            desc: "Live district-level weather across all 7 provinces on a real Nepal map.",
            href: "/en/weather",
            icon: "/brand/features/weather.svg",
          },
          {
            title: "Health & Wellness",
            desc: "Practical preventive care, seasonal precautions, and balanced nutrition guides.",
            href: "/en/categories/health",
            icon: "/brand/features/health.svg",
          },
          {
            title: "Education",
            desc: "Scholarships, Loksewa study plans, university tracks, and digital skills.",
            href: "/en/categories/education",
            icon: "/brand/features/education.svg",
          },
          {
            title: "Tourism",
            desc: "Himalayan treks, UNESCO heritage circuits, and community homestays.",
            href: "/en/categories/tourism",
            icon: "/brand/features/tourism.svg",
          },
          {
            title: "Explore Nepal",
            desc: "Highway tips, domestic flight planning, and province-by-province routes.",
            href: "/en/categories/travel",
            icon: "/brand/features/explore-nepal.svg",
          },
        ];

  const standards =
    lang === "ne"
      ? [
          {
            num: "०१",
            title: "स्वतन्त्र र मौलिक द्विभाषी लेखन",
            desc: "नेपाली र अंग्रेजी दुवै संस्करण छुट्टाछुट्टै सम्पादन गरिन्छ — यान्त्रिक अनुवादको भर पर्दैन।",
          },
          {
            num: "०२",
            title: "प्रमाणित नेपाली तथ्याङ्क",
            desc: "नेपाल सरकारको राजपत्र बिदा, वास्तविक ७७ जिल्ला निर्देशाङ्क र अद्यावधिक मौसम स्रोत।",
          },
          {
            num: "०३",
            title: "शान्त र छिटो पठन अनुभव",
            desc: "भड्किलो विज्ञापन वा अनावश्यक जटिलता बिना मोबाइल र डेस्कटप दुवैमा सहज पहुँच।",
          },
        ]
      : [
          {
            num: "01",
            title: "Independent Bilingual Authoring",
            desc: "Nepali and English editions are crafted separately for natural clarity — never raw machine translations.",
          },
          {
            num: "02",
            title: "Grounded in Official Nepal Data",
            desc: "Built on verified 2083 BS Rajpatra schedules, exact 77-district coordinates, and live weather feeds.",
          },
          {
            num: "03",
            title: "Calm, High-Speed Reading",
            desc: "Minimalist editorial layout engineered for fast loading on every mobile connection across Nepal.",
          },
        ];

  return (
    <div className="space-y-12">
      <Breadcrumbs
        items={[
          { label: ui.home, href: `/${lang}` },
          { label: lang === "ne" ? "हाम्रो बारेमा" : "About Us" },
        ]}
      />

      {/* 1. Asymmetric Editorial Hero + Founder Arjun Sharma Spotlight */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-accent-subtle)] px-3 py-1 text-xs font-extrabold tracking-wide text-[var(--color-accent-foreground)]">
            {lang === "ne" ? "डिजिटल नेपाल · सशक्त नेपाल" : "Digital Nepal · Stronger Nepal"}
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[var(--color-text-primary)] sm:text-4xl lg:text-[42px]">
            {lang === "ne"
              ? "नेपालबाट सुरु, विश्वभरका लागि — सबैका लागि एकै डिजिटल साथी"
              : "Born in Nepal, Built for Everyone — One Trusted Digital Companion"}
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            {lang === "ne"
              ? "मेरो डिजिटल साथी शिक्षा, स्वास्थ्य, यात्रा, पर्यटन, नागरिक जानकारी, ७७ जिल्लाको मौसम र नेपाली पात्रोलाई एउटै भरपर्दो, सफा र आधुनिक प्लेटफर्ममा जोड्ने स्वतन्त्र डिजिटल अभियान हो।"
              : "Mero Digital Sathi brings together practical bilingual guides, Nepal's 77-district weather map, and the official Bikram Sambat Patro in one calm, dependable platform built for everyday clarity."}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={`/${lang}/blogs`}
              className="mds-interactive mds-press rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-5 py-2.5 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)]"
            >
              {lang === "ne" ? "सबै लेखहरू पढ्नुहोस्" : "Read All Blogs"}
            </Link>
            <Link
              href={`/${lang}/contact`}
              className="mds-interactive mds-press rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-5 py-2.5 text-xs font-bold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              {lang === "ne" ? "सम्पर्क गर्नुहोस्" : "Contact Us"}
            </Link>
          </div>
        </div>

        {/* Founder Arjun Sharma Spotlight Card */}
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-7 lg:col-span-5">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/founder-arjun-sharma.png"
              alt={
                lang === "ne"
                  ? "अर्जुन शर्मा — संस्थापक, मेरो डिजिटल साथी"
                  : "Arjun Sharma — Founder, Mero Digital Sathi"
              }
              className="h-20 w-20 shrink-0 rounded-full border-2 border-[var(--color-accent)] object-cover sm:h-24 sm:w-24"
            />
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
                {lang === "ne" ? "संस्थापक" : "Founder"}
              </div>
              <h2 className="mt-0.5 text-xl font-extrabold text-[var(--color-text-primary)]">
                {lang === "ne" ? "अर्जुन शर्मा" : "Arjun Sharma"}
              </h2>
              <div className="text-xs text-[var(--color-text-muted)]">
                {lang === "ne" ? "मेरो डिजिटल साथी · नेपाल" : "Mero Digital Sathi · Nepal"}
              </div>
            </div>
          </div>

          <blockquote className="mt-5 border-l-2 border-[var(--color-accent)] pl-4 text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
            {lang === "ne"
              ? "“नेपालका विद्यार्थी, यात्री र हरेक नागरिकले दैनिक चाहिने सही सूचना, मौसम र पात्रो खोज्न दर्जनौं वेबसाइट धाउनु नपरोस् — यही सरल सोचबाट मेरो डिजिटल साथीको जन्म भयो।”"
              : "“Every student, traveler, and citizen in Nepal deserves one clean, trustworthy home for daily guides, district weather, and official Patro dates without fighting clutter.”"}
          </blockquote>
        </div>
      </section>

      {/* 2. Clean Editorial Metrics Strip */}
      <section className="grid grid-cols-2 gap-6 border-y border-[var(--color-border)] py-6 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label}>
            <div className="text-3xl font-extrabold tracking-tight text-[var(--color-primary)]">
              {s.value}
            </div>
            <div className="mt-1 text-xs font-medium text-[var(--color-text-secondary)]">
              {s.label}
            </div>
          </div>
        ))}
      </section>

      {/* 3. What We Build — 6 Vibrant Pillars */}
      <section className="space-y-5">
        <div className="max-w-2xl space-y-1">
          <div className="text-xs font-bold uppercase tracking-widest text-[var(--color-primary)]">
            {lang === "ne" ? "हाम्रो प्लेटफर्म" : "What We Cover"}
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
            {lang === "ne"
              ? "दैनिक जीवनलाई सहज बनाउने ६ मुख्य स्तम्भ"
              : "Six Pillars Designed for Everyday Utility"}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="mds-interactive mds-press group flex items-start gap-4 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5 hover:border-[var(--color-primary)] hover:bg-[var(--color-surface)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.icon} alt={p.title} className="h-12 w-12 shrink-0 object-contain" />
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)]">
                  {p.title}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  {p.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Story & Editorial Standards */}
      <section className="grid gap-8 border-t border-[var(--color-border)] pt-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <div className="text-xs font-bold uppercase tracking-widest text-[var(--color-primary)]">
            {lang === "ne" ? "हाम्रो मानक" : "Editorial Standards"}
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
            {lang === "ne"
              ? "विश्वास र स्पष्टतालाई सधैं पहिलो प्राथमिकता"
              : "Built on Clarity, Accuracy, and Respect for Readers"}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {lang === "ne"
              ? "हामी सनसनीखेज हेडलाइनभन्दा व्यावहारिक, प्रमाणित र दीर्घकालीन रूपमा उपयोगी सामग्रीमा विश्वास गर्छौं।"
              : "Rather than chasing clickbait headlines, we focus on evergreen, practical guides and dependable public utilities you can bookmark and return to every day."}
          </p>
        </div>

        <div className="divide-y divide-[var(--color-border)] rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] lg:col-span-7">
          {standards.map((st) => (
            <div key={st.num} className="flex items-start gap-4 p-5">
              <span className="font-mono text-sm font-extrabold text-[var(--color-primary)]">
                {st.num}
              </span>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[var(--color-text-primary)]">{st.title}</h3>
                <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  {st.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Clean Bottom CTA Band */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-sm)] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-surface)] p-6">
        <div className="space-y-1">
          <h2 className="text-base font-extrabold text-[var(--color-text-primary)]">
            {lang === "ne"
              ? "सुझाव, सहकार्य वा प्रश्न छ?"
              : "Have a topic suggestion or partnership idea?"}
          </h2>
          <p className="text-xs text-[var(--color-text-secondary)]">
            {lang === "ne"
              ? "हामीसँग सिधै फोन, व्हाट्सएप (+977-9856012911) वा इमेलमार्फत जोडिनुहोस्।"
              : "Reach Arjun Sharma and the editorial desk via WhatsApp (+977-9856012911) or email."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href={`/${lang}/contact`}
            className="mds-interactive mds-press rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)]"
          >
            {lang === "ne" ? "सम्पर्क पृष्ठ" : "Contact Page"}
          </Link>
          <a
            href="https://wa.me/9779856012911"
            target="_blank"
            rel="noopener noreferrer"
            className="mds-interactive mds-press rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-4 py-2 text-xs font-bold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
