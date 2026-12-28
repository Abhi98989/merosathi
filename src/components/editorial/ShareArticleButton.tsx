"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Locale } from "@/lib/i18n";

export function ShareArticleButton({ locale, title }: { locale: Locale; title: string }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard denial
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="mds-interactive mds-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[var(--color-success)]" />
          <span>{locale === "ne" ? "लिङ्क कपी भयो" : "Link Copied"}</span>
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" />
          <span>{locale === "ne" ? "सेयर गर्नुहोस्" : "Share"}</span>
        </>
      )}
    </button>
  );
}
