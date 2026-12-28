"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Locale } from "@/lib/i18n";
import { NavLinkItem } from "./Navigation";
import { SearchBar } from "@/components/controls/SearchBar";

export function MobileNavigation({
  locale,
  items,
  searchPlaceholder,
}: {
  locale: Locale;
  items: NavLinkItem[];
  searchPlaceholder: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="mds-interactive inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:border-[var(--color-primary)]"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <div className="mds-drawer-enter absolute inset-x-0 top-full z-50 border-b border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-4 shadow-[var(--shadow-subtle)]">
          <div className="mb-3">
            <SearchBar locale={locale} placeholder={searchPlaceholder} compact />
          </div>
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[var(--color-border)]">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="mds-interactive py-2.5 text-sm font-medium text-[var(--color-text-primary)] hover:text-[var(--color-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
