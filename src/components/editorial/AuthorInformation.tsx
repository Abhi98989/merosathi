import Link from "next/link";
import { Locale } from "@/lib/i18n";

export function AuthorInformation({
  locale,
  slug,
  name,
  role,
  bio,
  avatarUrl,
  compact = false,
}: {
  locale: Locale;
  slug: string;
  name: string;
  role?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <Link
        href={`/${locale}/authors/${slug}`}
        className="inline-flex items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt={name} className="h-6 w-6 rounded-full object-cover" />
        ) : (
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-primary)] text-[11px] font-bold text-[var(--color-primary-foreground)]">
            {name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <span>{name}</span>
      </Link>
    );
  }

  return (
    <div className="flex items-start gap-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt={name} className="h-14 w-14 shrink-0 rounded-full object-cover" />
      ) : (
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-lg font-bold text-[var(--color-primary-foreground)]">
          {name.slice(0, 1).toUpperCase()}
        </div>
      )}
      <div>
        <Link
          href={`/${locale}/authors/${slug}`}
          className="text-base font-bold text-[var(--color-text-primary)] hover:text-[var(--color-primary)] hover:underline"
        >
          {name}
        </Link>
        {role && <div className="text-xs font-medium text-[var(--color-primary)]">{role}</div>}
        {bio && <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">{bio}</p>}
      </div>
    </div>
  );
}
