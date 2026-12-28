"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CloudSun, Compass, Info, Phone, X } from "lucide-react";
import { getUiStrings, Locale } from "@/lib/i18n";
import { SearchBar } from "@/components/controls/SearchBar";

interface ExploreContextValue {
  open: boolean;
  openExplore: () => void;
  closeExplore: () => void;
  toggleExplore: () => void;
}

const ExploreContext = createContext<ExploreContextValue | null>(null);

export function useExplore() {
  const ctx = useContext(ExploreContext);
  if (!ctx) throw new Error("useExplore must be used inside ExploreProvider");
  return ctx;
}

export function ExploreProvider({
  locale,
  categories,
  children,
}: {
  locale: Locale;
  categories: Array<{ name: string; slug: string }>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const ui = getUiStrings(locale);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <ExploreContext.Provider
      value={{
        open,
        openExplore: () => setOpen(true),
        closeExplore: () => setOpen(false),
        toggleExplore: () => setOpen((v) => !v),
      }}
    >
      {children}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={locale === "ne" ? "अन्वेषण मेनु" : "Explore menu"}
          className="fixed inset-0 z-50 flex justify-end bg-[#010f4e]/40"
        >
          {/* Backdrop click to close */}
          <button
            type="button"
            aria-label={locale === "ne" ? "बन्द गर्नुहोस्" : "Close"}
            onClick={() => setOpen(false)}
            className="flex-1 cursor-default"
          />

          {/* Animated Right Slide-Over Explore Drawer */}
          <div className="mds-drawer-right flex h-full w-full max-w-sm flex-col border-l border-[var(--color-border)] bg-[var(--color-bg)]">
            <div className="h-1 w-full bg-[var(--color-accent)]" />

            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[var(--color-primary)]" />
                <span className="text-sm font-extrabold text-[var(--color-text-primary)]">
                  {locale === "ne" ? "अन्वेषण गर्नुहोस्" : "Explore Mero Digital Sathi"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={locale === "ne" ? "बन्द गर्नुहोस्" : "Close"}
                className="mds-interactive mds-press inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {/* Clean Search Inside Explore */}
              <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1">
                <SearchBar locale={locale} placeholder={ui.searchPlaceholder} compact />
              </div>

              {/* Synced Daily Utilities Hub (Patro + Weather) */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  {locale === "ne" ? "दैनिक नेपाल सेवा" : "Daily Nepal Utilities"}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href={`/${locale}/patro`}
                    onClick={() => setOpen(false)}
                    className="mds-interactive mds-press rounded-[var(--radius-sm)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] p-3 text-left"
                  >
                    <CalendarDays className="h-4 w-4 text-[var(--color-accent-foreground)]" />
                    <div className="mt-2 text-xs font-extrabold text-[var(--color-accent-foreground)]">
                      {ui.patro}
                    </div>
                    <div className="mt-0.5 text-[10px] text-[var(--color-text-secondary)]">
                      {locale === "ne" ? "पञ्चाङ्ग, बिदा र मौसम" : "Panchanga & Weather"}
                    </div>
                  </Link>

                  <Link
                    href={`/${locale}/weather`}
                    onClick={() => setOpen(false)}
                    className="mds-interactive mds-press rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-left hover:border-[var(--color-primary)]"
                  >
                    <CloudSun className="h-4 w-4 text-[var(--color-primary)]" />
                    <div className="mt-2 text-xs font-extrabold text-[var(--color-text-primary)]">
                      {ui.weather}
                    </div>
                    <div className="mt-0.5 text-[10px] text-[var(--color-text-secondary)]">
                      {locale === "ne" ? "७७ जिल्लाको नक्सा" : "77-District Map"}
                    </div>
                  </Link>
                </div>
              </div>

              {/* Categories Grid */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  {ui.categories}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/${locale}/categories/${cat.slug}`}
                      onClick={() => setOpen(false)}
                      className="mds-interactive mds-press rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-xs font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-subtle)] hover:text-[var(--color-primary)]"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              {/* About & Contact */}
              <div className="space-y-2 border-t border-[var(--color-border)] pt-4">
                <Link
                  href={`/${locale}/about`}
                  onClick={() => setOpen(false)}
                  className="mds-interactive flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2 py-2 text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
                >
                  <Info className="h-4 w-4 text-[var(--color-primary)]" />
                  <span>{locale === "ne" ? "हाम्रो बारेमा र सम्पर्क" : "About & Contact"}</span>
                </Link>
                <a
                  href="tel:+9779856012911"
                  className="mds-interactive flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2 py-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
                >
                  <Phone className="h-4 w-4 text-[var(--color-primary)]" />
                  <span>+977-9856012911</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </ExploreContext.Provider>
  );
}
