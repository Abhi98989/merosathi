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
      {/* Slide-up Explore Sheet */}
      {sheetOpen && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end bg-black/30">
          <button
            type="button"
            aria-label={locale === "ne" ? "बन्द गर्नुहोस्" : "Close"}
            onClick={() => setSheetOpen(false)}
            className="flex-1 cursor-default"
          />
          <div className="mds-sheet-enter mx-3 mb-20 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 shadow-[0_12px_32px_rgba(1,15,78,0.16)]">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
              <span className="text-sm font-bold text-[var(--color-text-primary)]">
                {ui.categories}
              </span>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label={locale === "ne" ? "बन्द गर्नुहोस्" : "Close"}
                className="mds-interactive mds-press inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-text-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-3.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1">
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

      {/* Floating 3-Option Pill Bottom Navigation Bar */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-3.5 z-50 flex justify-center px-4"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(120%)",
          transition:
            "transform 220ms var(--ease-enter), opacity 180ms var(--ease-standard)",
        }}
      >
        <nav
          aria-label="Mobile floating navigation"
          className="pointer-events-auto grid w-full max-w-[340px] grid-cols-3 gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)]/95 p-1.5 shadow-[0_8px_24px_rgba(1,15,78,0.14)] backdrop-blur-xs"
        >
          <Link
            href={`/${locale}`}
            onClick={() => setSheetOpen(false)}
            className={`mds-interactive mds-press flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold ${
              isHome
                ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
            }`}
          >
            <Home className={`h-4 w-4 shrink-0 ${isHome ? "text-[var(--color-accent)]" : ""}`} />
            <span className="truncate">{ui.home}</span>
          </Link>

          <button
            type="button"
            onClick={() => setSheetOpen((v) => !v)}
            aria-expanded={sheetOpen}
            className={`mds-interactive mds-press flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold ${
              isExplore
                ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
            }`}
          >
            <LayoutGrid
              className={`h-4 w-4 shrink-0 ${isExplore ? "text-[var(--color-accent)]" : ""}`}
            />
            <span>{locale === "ne" ? "विधा" : "Explore"}</span>
          </button>

          <Link
            href={`/${locale}/weather`}
            onClick={() => setSheetOpen(false)}
            className={`mds-interactive mds-press flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold ${
              isWeather
                ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
            }`}
          >
            <CloudSun
              className={`h-4 w-4 shrink-0 ${isWeather ? "text-[var(--color-accent)]" : ""}`}
            />
            <span className="truncate">{ui.weather}</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}
