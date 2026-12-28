"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Locale } from "@/lib/i18n";

export function LanguageSwitcher({
  locale,
  alternateHref,
}: {
  locale: Locale;
  alternateHref?: string;
}) {
  const pathname = usePathname();
  const targetLocale: Locale = locale === "ne" ? "en" : "ne";

  const href =
    alternateHref ??
    (pathname?.startsWith(`/${locale}`)
      ? pathname.replace(`/${locale}`, `/${targetLocale}`)
      : `/${targetLocale}`);

  return (
    <Link
      href={href}
      hrefLang={targetLocale === "ne" ? "ne-NP" : "en-US"}
      className="inline-flex h-9 items-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
    >
      {targetLocale === "ne" ? "नेपाली" : "English"}
    </Link>
  );
}
