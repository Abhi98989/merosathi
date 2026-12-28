"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  CloudSun,
  Info,
  Mail,
  Phone,
  X,
} from "lucide-react";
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
          <button
            type="button"
            aria-label={locale === "ne" ? "बन्द गर्नुहोस्" : "Close"}
            onClick={() => setOpen(false)}
            className="flex-1 cursor-default"
          />

          <div className="mds-drawer-right flex h-full w-full max-w-sm flex-col border-l border-[var(--color-border)] bg-[var(--color-bg)]">
            <div className="h-1 w-full bg-[var(--color-accent)]" />

            {/* Brand Masthead inside Drawer */}
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/logo.png"
                  alt="Mero Digital Sathi"
                  className="h-8 w-8 rounded-full object-contain"
                />
                <div className="leading-tight">
                  <div className="text-xs font-extrabold text-[var(--color-primary)]">
                    {locale === "ne" ? "मेरो डिजिटल साथी" : "Mero Digital Sathi"}
                  </div>
                  <div className="text-[10px] text-[var(--color-text-muted)]">
                    {locale === "ne"
                      ? "सबैका लागि, एकै डिजिटल साथी"
                      : "Digital Nepal, Stronger Nepal"}
                  </div>
                </div>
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

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {/* Search */}
              <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1">
                <SearchBar locale={locale} placeholder={ui.searchPlaceholder} compact />
              </div>

              {/* All Blogs Feature Link */}
              <Link
                href={`/${locale}/blogs`}
                onClick={() => setOpen(false)}
                className="mds-interactive mds-press flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--color-primary)] bg-[var(--color-primary-subtle)] px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <BookOpen className="h-4 w-4 text-[var(--color-primary)]" />
                  <div>
                    <div className="text-xs font-extrabold text-[var(--color-primary)]">
                      {locale === "ne" ? "सबै लेखहरू पढ्नुहोस्" : "Read All Blogs"}
                    </div>
                    <div className="text-[10px] text-[var(--color-text-secondary)]">
                      {locale === "ne"
                        ? "शिक्षा, स्वास्थ्य, यात्रा, पर्यटन र जानकारी"
                        : "Browse our full bilingual editorial library"}
                    </div>
                  </div>
                </div>
              </Link>

              {/* Daily Nepal Utilities */}
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-text-muted)]">
                  {locale === "ne" ? "दैनिक नेपाल सेवा" : "Daily Nepal Utilities"}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href={`/${locale}/patro`}
                    onClick={() => setOpen(false)}
                    className="mds-interactive mds-press rounded-[var(--radius-sm)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] p-3"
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
                    className="mds-interactive mds-press rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 hover:border-[var(--color-primary)]"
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

              {/* Categories */}
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-text-muted)]">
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

              {/* Separate About & Contact */}
              <div className="space-y-1.5 border-t border-[var(--color-border)] pt-4">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-text-muted)]">
                  {locale === "ne" ? "प्लेटफर्म" : "Platform"}
                </div>
                <Link
                  href={`/${locale}/about`}
                  onClick={() => setOpen(false)}
                  className="mds-interactive flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
                >
                  <Info className="h-4 w-4 text-[var(--color-primary)]" />
                  <span>{locale === "ne" ? "हाम्रो बारेमा" : "About Us"}</span>
                </Link>
                <Link
                  href={`/${locale}/contact`}
                  onClick={() => setOpen(false)}
                  className="mds-interactive flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
                >
                  <Mail className="h-4 w-4 text-[var(--color-primary)]" />
                  <span>{locale === "ne" ? "सम्पर्क गर्नुहोस्" : "Contact Us"}</span>
                </Link>
              </div>
            </div>

            {/* Pinned Direct Contact Footer inside Drawer */}
            <div className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <a
                  href="tel:+9779856012911"
                  className="inline-flex items-center gap-1.5 font-bold text-[var(--color-text-primary)] hover:text-[var(--color-primary)]"
                >
                  <Phone className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  <span>+977-9856012911</span>
                </a>
                <a
                  href="https://wa.me/9779856012911"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[var(--color-primary)] px-2.5 py-1 text-[10px] font-bold text-white"
                >
                  WhatsApp
                </a>
              </div>
              <div className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                info@merodigitalsathi.com · merodigitalsathi.com
              </div>
            </div>
          </div>
        </div>
      )}
    </ExploreContext.Provider>
  );
}
