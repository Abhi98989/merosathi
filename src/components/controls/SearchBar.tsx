"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Locale } from "@/lib/i18n";

export function SearchBar({
  locale,
  placeholder,
  initialQuery = "",
  compact = false,
}: {
  locale: Locale;
  placeholder: string;
  initialQuery?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/${locale}/search?q=${encodeURIComponent(q)}` : `/${locale}/search`);
  }

  return (
    <form onSubmit={onSubmit} role="search" className="relative flex w-full items-center">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] pl-3 pr-9 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] ${
          compact ? "h-9" : "h-11"
        }`}
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-2 inline-flex h-7 w-7 items-center justify-center rounded text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
      >
        <Search className="h-4 w-4" />
      </button>
    </form>
  );
}
