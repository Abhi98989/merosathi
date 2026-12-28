import Link from "next/link";
import { getUiStrings, Locale } from "@/lib/i18n";

export function Footer({
  locale,
  siteName,
  categories,
  contactEmail,
  address,
}: {
  locale: Locale;
  siteName: string;
  categories: Array<{ name: string; slug: string }>;
  contactEmail?: string | null;
  address?: string | null;
}) {
  const ui = getUiStrings(locale);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t-2 border-[var(--color-primary)] bg-[var(--color-surface)] text-[var(--color-text-secondary)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo.png" alt={siteName} className="h-10 w-10 rounded-full object-contain" />
            <span className="text-lg font-bold text-[var(--color-primary)]">{siteName}</span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed">{ui.footerNote}</p>
          {address && <p className="mt-2 text-xs text-[var(--color-text-muted)]">{address}</p>}
          {contactEmail && (
            <p className="mt-1 text-xs">
              <a href={`mailto:${contactEmail}`} className="text-[var(--color-primary)] hover:underline">
                {contactEmail}
              </a>
            </p>
          )}
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary)]">
            {ui.categories}
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/${locale}/categories/${c.slug}`}
                  className="hover:text-[var(--color-primary)] hover:underline"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary)]">
            {locale === "ne" ? "उपयोगी सेवाहरू" : "Nepal Utilities"}
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href={`/${locale}/weather`} className="hover:text-[var(--color-primary)] hover:underline">
                {ui.allDistrictsWeather}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/patro`} className="hover:text-[var(--color-primary)] hover:underline">
                {ui.patro}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/search`} className="hover:text-[var(--color-primary)] hover:underline">
                {ui.search}
              </Link>
            </li>
            <li>
              <Link
                href={locale === "ne" ? "/en" : "/ne"}
                className="hover:text-[var(--color-primary)] hover:underline"
              >
                {ui.switchLanguage}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--color-border)] py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-[var(--color-text-muted)] sm:px-6">
          <span>
            © {year} {ui.copyright}
          </span>
          <Link href="/admin" className="hover:text-[var(--color-primary)]">
            CMS
          </Link>
        </div>
      </div>
    </footer>
  );
}
