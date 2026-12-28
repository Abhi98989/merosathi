"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Search, X } from "lucide-react";
import { Locale } from "@/lib/i18n";

const STORAGE_KEY_PREFIX = "mds-recent-searches-";
const MAX_HISTORY = 6;

function readHistory(locale: Locale): string[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${locale}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string" && x.trim().length > 0).slice(0, MAX_HISTORY)
      : [];
  } catch {
    return [];
  }
}

function writeHistory(locale: Locale, items: string[]) {
  try {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${locale}`, JSON.stringify(items.slice(0, MAX_HISTORY)));
  } catch {
    // Ignore storage quota / private mode restrictions
  }
}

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
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [history, setHistory] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setHistory(readHistory(locale));
  }, [locale]);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function executeSearch(term: string) {
    const q = term.trim();
    if (q) {
      const next = [q, ...history.filter((item) => item.toLowerCase() !== q.toLowerCase())].slice(
        0,
        MAX_HISTORY
      );
      setHistory(next);
      writeHistory(locale, next);
      setQuery(q);
      setOpen(false);
      router.push(`/${locale}/search?q=${encodeURIComponent(q)}`);
    } else {
      setOpen(false);
      router.push(`/${locale}/search`);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    executeSearch(query);
  }

  function removeHistoryItem(term: string) {
    const next = history.filter((item) => item !== term);
    setHistory(next);
    writeHistory(locale, next);
  }

  function clearHistory() {
    setHistory([]);
    writeHistory(locale, []);
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={onSubmit}
        role="search"
        className={`mds-interactive flex w-full items-center rounded-[var(--radius-sm)] bg-[var(--color-bg)] px-2.5 ${
          compact ? "h-8" : "h-10"
        }`}
      >
        <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]" />
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="mds-search-input w-full border-0 bg-transparent text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] outline-none focus:outline-none focus-visible:outline-none sm:text-sm"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={locale === "ne" ? "मेटाउनुहोस्" : "Clear search"}
            className="ml-1 inline-flex h-5 w-5 items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] outline-none focus:outline-none"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {open && history.length > 0 && (
        <div className="mds-drawer-enter absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] shadow-[var(--shadow-subtle)]">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] px-3 py-1.5 text-[11px]">
            <span className="font-semibold text-[var(--color-text-muted)]">
              {locale === "ne" ? "हालका खोजीहरू" : "Recent Searches"}
            </span>
            <button
              type="button"
              onClick={clearHistory}
              className="text-[var(--color-primary)] hover:underline"
            >
              {locale === "ne" ? "सबै हटाउनुहोस्" : "Clear"}
            </button>
          </div>

          <ul className="divide-y divide-[var(--color-border)]">
            {history.map((item) => (
              <li
                key={item}
                className="flex items-center justify-between px-3 py-1.5 text-xs hover:bg-[var(--color-surface)]"
              >
                <button
                  type="button"
                  onClick={() => executeSearch(item)}
                  className="flex flex-1 items-center gap-2 truncate text-left text-[var(--color-text-primary)]"
                >
                  <Clock className="h-3 w-3 shrink-0 text-[var(--color-text-muted)]" />
                  <span className="truncate">{item}</span>
                </button>
                <button
                  type="button"
                  onClick={() => removeHistoryItem(item)}
                  aria-label={`Remove ${item}`}
                  className="ml-2 text-[var(--color-text-muted)] hover:text-[var(--color-danger)]"
                >
                  <X className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
