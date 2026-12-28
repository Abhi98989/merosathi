"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeSwitcher({
  lightLabel = "Light",
  darkLabel = "Dark",
}: {
  lightLabel?: string;
  darkLabel?: string;
}) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const current =
      document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    setTheme(current);
    setMounted(true);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("mds-theme", next);
    } catch {
      // Ignore storage restrictions
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? lightLabel : darkLabel}
      title={theme === "dark" ? lightLabel : darkLabel}
      className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
    >
      {mounted && theme === "dark" ? (
        <Sun className="h-4 w-4 text-[var(--color-accent)]" />
      ) : (
        <Moon className="h-4 w-4 text-[var(--color-primary)]" />
      )}
      <span className="hidden sm:inline">{mounted && theme === "dark" ? lightLabel : darkLabel}</span>
    </button>
  );
}
