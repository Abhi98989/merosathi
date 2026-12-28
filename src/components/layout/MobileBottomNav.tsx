"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CalendarDays, Compass } from "lucide-react";
import { getUiStrings, Locale } from "@/lib/i18n";
import { useExplore } from "./ExploreDrawer";

export function MobileBottomNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const ui = getUiStrings(locale);
  const { open, toggleExplore, closeExplore } = useExplore();
  const [visible, setVisible] = useState(true);
  const lastYRef = useRef(0);

  useEffect(() => {
    function onScroll() {
      if (open) {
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
  }, [open]);

  const isHome = pathname === `/${locale}`;
  const isPatro = pathname.startsWith(`/${locale}/patro`);
  const isExplore =
    open ||
    pathname.startsWith(`/${locale}/categories`) ||
    pathname.startsWith(`/${locale}/weather`) ||
    pathname.startsWith(`/${locale}/search`);

  return (
    <div className="lg:hidden">
      {/* Floating 3-Option Pill Bottom Navigation Bar: Home | Patro | Explore */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-3.5 z-40 flex justify-center px-4"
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
            onClick={closeExplore}
            className={`mds-interactive mds-press flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold ${
              isHome
                ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
            }`}
          >
            <Home className={`h-4 w-4 shrink-0 ${isHome ? "text-[var(--color-accent)]" : ""}`} />
            <span>{ui.home}</span>
          </Link>

          <Link
            href={`/${locale}/patro`}
            onClick={closeExplore}
            className={`mds-interactive mds-press flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold ${
              isPatro
                ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
            }`}
          >
            <CalendarDays
              className={`h-4 w-4 shrink-0 ${isPatro ? "text-[var(--color-accent)]" : ""}`}
            />
            <span>{locale === "ne" ? "पात्रो" : "Patro"}</span>
          </Link>

          <button
            type="button"
            onClick={toggleExplore}
            aria-expanded={open}
            className={`mds-interactive mds-press flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold ${
              isExplore
                ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
            }`}
          >
            <Compass
              className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                open ? "rotate-90" : ""
              } ${isExplore ? "text-[var(--color-accent)]" : ""}`}
            />
            <span>{locale === "ne" ? "अन्वेषण" : "Explore"}</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
