import Link from "next/link";
import { getUiStrings, Locale } from "@/lib/i18n";
import { Navigation, NavLinkItem } from "./Navigation";
import { MobileNavigation } from "./MobileNavigation";
import { SearchBar } from "@/components/controls/SearchBar";
import { LanguageSwitcher } from "@/components/controls/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/controls/ThemeSwitcher";

export function Header({
  locale,
  siteName,
  tagline,
  categories,
  todayLabel,
}: {
  locale: Locale;
  siteName: string;
  tagline: string;
  categories: Array<{ name: string; slug: string }>;
  todayLabel: string;
}) {
  const ui = getUiStrings(locale);

  const navItems: NavLinkItem[] = [
    { href: `/${locale}`, label: ui.home },
    ...categories.slice(0, 5).map((c) => ({
      href: `/${locale}/categories/${c.slug}`,
      label: c.name,
    })),
    { href: `/${locale}/weather`, label: ui.weather },
    { href: `/${locale}/patro`, label: ui.patro },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      {/* Golden yellow brand highlight bar */}
      <div className="h-1 w-full bg-[var(--color-accent)]" aria-hidden="true" />
      {/* Editorial top utility bar */}
      <div className="border-b border-[var(--color-border)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs sm:px-6">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--color-accent)]" />
            <span className="font-medium">{todayLabel}</span>
          </div>
          <div className="hidden truncate font-medium text-[var(--color-accent)] sm:block">
            {tagline}
          </div>
        </div>
      </div>

      {/* Main Masthead */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href={`/${locale}`} className="mds-interactive flex shrink-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo.png"
              alt={siteName}
              className="h-11 w-11 rounded-full object-contain"
            />
            <div className="leading-tight">
              <div className="flex items-center gap-1 text-base font-bold tracking-tight sm:text-lg">
                {locale === "en" ? (
                  <>
                    <span className="text-[var(--color-primary)]">Mero Digital</span>
                    <span className="rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-1.5 py-0.5 text-[var(--color-accent-foreground)]">
                      Sathi
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[var(--color-primary)]">मेरो डिजिटल</span>
                    <span className="rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-1.5 py-0.5 text-[var(--color-accent-foreground)]">
                      साथी
                    </span>
                  </>
                )}
              </div>
              <div className="hidden text-[11px] text-[var(--color-text-muted)] lg:block">
                {locale === "ne" ? "सबैका लागि, एकै डिजिटल साथी" : "Mero Digital Sathi · Nepal"}
              </div>
            </div>
          </Link>

          <div className="hidden w-64 lg:block">
            <SearchBar locale={locale} placeholder={ui.searchPlaceholder} compact />
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher locale={locale} />
            <ThemeSwitcher lightLabel={ui.lightMode} darkLabel={ui.darkMode} />
            <MobileNavigation
              locale={locale}
              items={navItems}
              searchPlaceholder={ui.searchPlaceholder}
            />
          </div>
        </div>

        {/* Desktop Category Navigation Strip */}
        <div className="hidden border-t border-[var(--color-border)] md:block">
          <Navigation locale={locale} items={navItems} />
        </div>
      </div>
    </header>
  );
}
