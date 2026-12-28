"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, CloudSun, CalendarDays, X } from "lucide-react";
import { getUiStrings, Locale } from "@/lib/i18n";
import { SearchBar } from "@/components/controls/SearchBar";

export function MobileBottomNav({
  locale,
  categories,
}: {
  locale: Locale;
  categories: Array<{ name: string; slug: string }>;
}) {
  const pathname = usePathname();
  const ui = getUiStrings(locale);
  const [visible, setVisible] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const lastYRef = useRef(0);

  useEffect(() => {
    setSheetOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onScroll() {
      if (sheetOpen) {
        setVisible(true);
        return;
      }
      const y = window.scrollY;
      const delta = y - lastYRef.current;

      if (y < 40) {
        setVisible(true);
      } else if (delta > 10) {
        setVisible(false);
      } else if (delta < -10) {
        setVisible(true);
      }
      lastYRef.current = y;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sheetOpen]);

  useEffect(() => {
    if (!sheetOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSheetOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sheetOpen]);

  const isHome = pathname === `/${locale}`;
  const isWeather = pathname.startsWith(`/${locale}/weather`);
  const isExplore =
    sheetOpen ||
    pathname.startsWith(`/${locale}/categories`) ||
    pathname.startsWith(`/${locale}/search`);

  return (
    <div className="lg:hidden">
      {/* Slide-up Explore Sheet (Categories + Search + Patro) */}
      {sheetOpen && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end bg-black/35">
          <button
            type="button"
            aria-label={locale === "ne" ? "बन्द गर्नुहोस्" : "Close"}
            onClick={() => setSheetOpen(false)}
            className="flex-1 cursor-default"
          />
          <div className="mds-fade-in rounded-t-[var(--radius-lg)] border-t border-[var(--color-border)] bg-[var(--color-bg)] px-4 pb-20 pt-4">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
              <span className="text-sm font-bold text-[var(--color-text-primary)]">
                {ui.categories}
              </span>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label={locale === "ne" ? "बन्द गर्नुहोस्" : "Close"}
                className="mds-interactive mds-press inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-surface)] text-[var(--color-text-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1">
              <SearchBar locale={locale} placeholder={ui.searchPlaceholder} compact />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/${locale}/categories/${cat.slug}`}
                  onClick={() => setSheetOpen(false)}
                  className="mds-interactive mds-press rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-xs font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  {cat.name}
                </Link>
              ))}
              <Link
                href={`/${locale}/patro`}
                onClick={() => setSheetOpen(false)}
                className="mds-interactive mds-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] px-3 py-2.5 text-xs font-bold text-[var(--color-accent-foreground)]"
              >
                <CalendarDays className="h-3.5 w-3.5" />
                <span>{ui.patro}</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Fixed 3-Option Bottom Navigation Bar (Auto-hides on scroll down, shows on scroll up) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--color-border)] bg-[var(--color-bg)]/95 backdrop-blur-xs"
        style={{
          transform: visible ? "translateY(0)" : "translateY(100%)",
          transition: "transform var(--motion-base) var(--ease-standard)",
        }}
      >
        <div className="mx-auto grid h-14 max-w-md grid-cols-3">
          <Link
            href={`/${locale}`}
            onClick={() => setSheetOpen(false)}
            className={`mds-interactive mds-press relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              isHome
                ? "text-[var(--color-primary)]"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
            }`}
          >
            {isHome && (
              <span className="absolute top-0 h-0.5 w-10 bg-[var(--color-accent)]" />
            )}
            <Home className="h-5 w-5" />
            <span>{ui.home}</span>
          </Link>

          <button
            type="button"
            onClick={() => setSheetOpen((v) => !v)}
            aria-expanded={sheetOpen}
            className={`mds-interactive mds-press relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              isExplore
                ? "text-[var(--color-primary)]"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
            }`}
          >
            {isExplore && (
              <span className="absolute top-0 h-0.5 w-10 bg-[var(--color-accent)]" />
            )}
            <LayoutGrid className="h-5 w-5" />
            <span>{ui.categories}</span>
          </button>

          <Link
            href={`/${locale}/weather`}
            onClick={() => setSheetOpen(false)}
            className={`mds-interactive mds-press relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              isWeather
                ? "text-[var(--color-primary)]"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
            }`}
          >
            {isWeather && (
              <span className="absolute top-0 h-0.5 w-10 bg-[var(--color-accent)]" />
            )}
            <CloudSun className="h-5 w-5" />
            <span>{ui.weather}</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
