import Link from "next/link";
import { getUiStrings, Locale } from "@/lib/i18n";

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    href: "https://facebook.com/merodigitalsathi",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://instagram.com/merodigitalsathi",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1.1-.4-2.2-.1-1.3-.1-1.6-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4 1.3-.1 1.6-.1 4.9-.1zm0 3.2a6.6 6.6 0 1 0 0 13.2 6.6 6.6 0 0 0 0-13.2zm0 10.9a4.3 4.3 0 1 1 0-8.6 4.3 4.3 0 0 1 0 8.6zm6.9-11.2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" />
      </svg>
    ),
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/9779856012911",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.85L2 22l5.3-1.39A9.9 9.9 0 1 0 12.04 2zm5.77 14.02c-.24.68-1.4 1.3-1.93 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.37-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.12.58.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.7-.17 1.38z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://youtube.com/@merodigitalsathi",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.2V8.8l5.2 3.2-5.2 3.2z" />
      </svg>
    ),
  },
];

export function Footer({
  locale,
  siteName,
  categories,
  contactEmail,
  contactPhone,
  address,
}: {
  locale: Locale;
  siteName: string;
  categories: Array<{ name: string; slug: string }>;
  contactEmail?: string | null;
  contactPhone?: string | null;
  address?: string | null;
}) {
  const ui = getUiStrings(locale);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-12 border-t-2 border-[var(--color-accent)] bg-[#0b1f54] text-slate-200">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 md:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo.png"
              alt={siteName}
              className="h-10 w-10 rounded-full bg-white object-contain p-0.5"
            />
            <div className="leading-tight">
              <div className="flex items-center gap-1 text-sm font-bold text-white">
                {locale === "ne" ? (
                  <>
                    <span>मेरो डिजिटल</span>
                    <span className="rounded-[3px] bg-[var(--color-accent)] px-1.5 py-0.5 text-xs text-[#010f4e]">
                      साथी
                    </span>
                  </>
                ) : (
                  <>
                    <span>Mero Digital</span>
                    <span className="rounded-[3px] bg-[var(--color-accent)] px-1.5 py-0.5 text-xs text-[#010f4e]">
                      Sathi
                    </span>
                  </>
                )}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-300">
                {locale === "ne"
                  ? "सबैका लागि, एकै डिजिटल साथी"
                  : "One Digital Companion for Nepal"}
              </div>
            </div>
          </div>

          <div className="space-y-1 text-xs text-slate-300">
            <p className="font-medium text-[var(--color-accent)]">
              {locale === "ne" ? "डिजिटल नेपाल, सशक्त नेपाल" : "Digital Nepal, Stronger Nepal"}
            </p>
            {contactPhone && (
              <p>
                <a href={`tel:${contactPhone.replace(/\s+/g, "")}`} className="hover:text-[var(--color-accent)]">
                  {contactPhone}
                </a>
              </p>
            )}
            {contactEmail && (
              <p>
                <a href={`mailto:${contactEmail}`} className="hover:text-[var(--color-accent)] hover:underline">
                  {contactEmail}
                </a>
              </p>
            )}
            {address && <p className="text-slate-400">{address}</p>}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            {ui.categories}
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-300">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/${locale}/categories/${c.slug}`} className="mds-interactive hover:text-[var(--color-accent)]">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            {locale === "ne" ? "उपयोगी लिङ्क" : "Quick Links"}
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-300">
            <li>
              <Link href={`/${locale}/weather`} className="mds-interactive hover:text-[var(--color-accent)]">
                {ui.allDistrictsWeather}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/patro`} className="mds-interactive hover:text-[var(--color-accent)]">
                {ui.patro}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/blogs`} className="mds-interactive hover:text-[var(--color-accent)]">
                {locale === "ne" ? "सबै लेखहरू" : "All Blogs"}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/about`} className="mds-interactive hover:text-[var(--color-accent)]">
                {locale === "ne" ? "हाम्रो बारेमा" : "About Us"}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/contact`} className="mds-interactive hover:text-[var(--color-accent)]">
                {locale === "ne" ? "सम्पर्क" : "Contact Us"}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/search`} className="mds-interactive hover:text-[var(--color-accent)]">
                {ui.search}
              </Link>
            </li>
            <li>
              <Link href="/admin" className="mds-interactive hover:text-[var(--color-accent)]">
                CMS
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            {locale === "ne" ? "हामीसँग जोडिनुहोस्" : "Connect With Us"}
          </h3>
          <div className="mt-3 flex items-center gap-2.5">
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.name}
                title={s.name}
                className="mds-interactive mds-press inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[#010f4e]"
              >
                {s.icon}
              </a>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3 text-xs text-slate-300">
            <Link href="/ne" className="hover:text-[var(--color-accent)]">
              नेपाली
            </Link>
            <span className="opacity-40">|</span>
            <Link href="/en" className="hover:text-[var(--color-accent)]">
              English
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-3.5 pb-20 text-center text-[11px] text-slate-300 lg:pb-3.5">
        © {year} {ui.copyright}
      </div>
    </footer>
  );
}
