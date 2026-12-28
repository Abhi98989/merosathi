"use client";

import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";
import { Locale } from "@/lib/i18n";

export function ScrollToTopButton({ locale }: { locale: Locale }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 360);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function scrollToTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={locale === "ne" ? "माथि जानुहोस्" : "Back to top"}
      title={locale === "ne" ? "माथि जानुहोस्" : "Back to top"}
      className="mds-interactive mds-press fixed bottom-20 right-4 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-accent)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-[var(--shadow-subtle)] hover:bg-[var(--color-primary-hover)] lg:bottom-6 lg:right-6"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(10px)",
        pointerEvents: visible ? "auto" : "none",
        transition:
          "opacity var(--motion-base) var(--ease-standard), transform var(--motion-base) var(--ease-standard)",
      }}
    >
      <ChevronUp className="h-5 w-5" />
    </button>
  );
}
