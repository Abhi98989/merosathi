"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Locale } from "@/lib/i18n";

export interface NavLinkItem {
  href: string;
  label: string;
}

export function Navigation({ items }: { locale: Locale; items: NavLinkItem[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "text-[var(--color-primary)]"
                : "text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
            }`}
          >
            {item.label}
            {active && (
              <span className="absolute inset-x-3 -bottom-[1px] h-0.5 bg-[var(--color-accent)]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
