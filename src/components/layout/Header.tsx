"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass } from "lucide-react";
import { getUiStrings, Locale } from "@/lib/i18n";
import { SearchBar } from "@/components/controls/SearchBar";
import { useExplore } from "./ExploreDrawer";

export function Header({
  locale,
  siteName,
  categories,
  todayLabel,
}: {
  locale: Locale;
  siteName: string;
  tagline: string;
  categories: Array<{ name: string; slug: string }>;
  todayLabel: string;
}) {
  const pathname = usePathname();
  const ui = getUiStrings(locale);
  const { open, toggleExplore } = useExplore();

  const navItems = [
    { href: `/${locale}`, label: ui.home },
    { href: `/${locale}/patro`, label: ui.patro },
    ...categories.slice(0, 4).map((c) => ({
      href: `/${locale}/categories/${c.slug}`,
      label: c.name,
    })),
    { href: `/${locale}/about`, label: locale === "ne" ? "हाम्रो बारेमा" : "About" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      {/* Row 1: Clean Utility Bar */}
      <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5 text-xs">
          <div className="truncate font-medium text-[var(--color-text-secondary)]">
            {todayLabel}
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="inline-flex overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] text-xs font-semibold">
              <Link
                href="/ne"
                hrefLang="ne-NP"
                className={`mds-interactive px-2.5 py-1 ${
                  locale === "ne"
                    ? "bg-[var(--color-accent)] text-[var(--color-accent-foreground)]"
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
                }`}
              >
                नेपाली
              </Link>
              <Link
                href="/en"
                hrefLang="en-US"
                className={`mds-interactive px-2.5 py-1 ${
                  locale === "en"
                    ? "bg-[var(--color-accent)] text-[var(--color-accent-foreground)]"
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
                }`}
              >
                EN
              </Link>
            </div>

            <div className="hidden w-56 md:block">
              <SearchBar locale={locale} placeholder={ui.search} compact />
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Clean Masthead + Pill Nav + Animated Right-Corner Explore Trigger */}
      <div className="relative mx-auto max-w-6xl px-4">
        <div className="flex h-15 items-center justify-between gap-3 sm:h-16">
          <Link href={`/${locale}`} className="mds-interactive flex shrink-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo.png"
              alt={siteName}
              className="h-9 w-9 rounded-full object-contain sm:h-11 sm:w-11"
            />
            <div className="leading-none">
              <div className="flex items-center gap-1 text-sm font-extrabold tracking-tight sm:text-base">
                {locale === "ne" ? (
                  <>
                    <span className="text-[var(--color-primary)]">मेरो डिजिटल</span>
                    <span className="rounded-[3px] bg-[var(--color-accent)] px-1.5 py-0.5 text-[var(--color-accent-foreground)]">
                      साथी
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[var(--color-primary)]">Mero Digital</span>
                    <span className="rounded-[3px] bg-[var(--color-accent)] px-1.5 py-0.5 text-[var(--color-accent-foreground)]">
                      Sathi
                    </span>
                  </>
                )}
              </div>
              <div className="mt-1 hidden text-[11px] text-[var(--color-text-muted)] sm:block">
                {locale === "ne"
                  ? "सबैका लागि, एकै डिजिटल साथी"
                  : "One Digital Companion for Nepal"}
              </div>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`mds-interactive mds-press rounded-full px-3 py-1.5 text-sm font-semibold ${
                    active
                      ? "bg-[var(--color-primary-subtle)] text-[var(--color-primary)]"
                      : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Corner Animated Explore Button (Mobile Only) */}
          <button
            type="button"
            onClick={toggleExplore}
            aria-expanded={open}
            className={`mds-interactive mds-press inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold lg:hidden ${
              open
                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                : "border-[var(--color-primary)] bg-[var(--color-bg)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white"
            }`}
          >
            <Compass
              className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
            />
            <span>{locale === "ne" ? "अन्वेषण" : "Explore"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
