import Link from "next/link";
import { ArticleStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  let stats = {
    published: 0,
    drafts: 0,
    review: 0,
    categories: 0,
    authors: 0,
    media: 0,
    districts: 77,
    calendarEvents: 0,
  };
  let recentLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    createdAt: Date;
    user: { name: string } | null;
  }> = [];

  if (isDatabaseConfigured()) {
    try {
      const [published, drafts, review, categories, authors, media, districts, calendarEvents, logs] =
        await Promise.all([
          prisma.article.count({ where: { status: ArticleStatus.PUBLISHED } }),
          prisma.article.count({ where: { status: ArticleStatus.DRAFT } }),
          prisma.article.count({ where: { status: ArticleStatus.REVIEW } }),
          prisma.category.count(),
          prisma.author.count(),
          prisma.media.count(),
          prisma.weatherDistrict.count(),
          prisma.calendarEvent.count(),
          prisma.auditLog.findMany({
            take: 8,
            orderBy: { createdAt: "desc" },
            include: { user: { select: { name: true } } },
          }),
        ]);
      stats = { published, drafts, review, categories, authors, media, districts, calendarEvents };
      recentLogs = logs;
    } catch {
      // Graceful fallback if DB is unreachable
    }
  }

  const cards = [
    { label: "Published Articles", value: stats.published, href: "/admin/articles?status=PUBLISHED" },
    { label: "In Review", value: stats.review, href: "/admin/articles?status=REVIEW" },
    { label: "Drafts", value: stats.drafts, href: "/admin/articles?status=DRAFT" },
    { label: "Categories", value: stats.categories, href: "/admin/categories" },
    { label: "Authors", value: stats.authors, href: "/admin/authors" },
    { label: "Media Assets", value: stats.media, href: "/admin/media" },
    { label: "Weather Districts", value: stats.districts, href: "/admin/settings" },
    { label: "Patro Events", value: stats.calendarEvents, href: "/admin/calendar" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Manage Nepali & English articles, taxonomy, media, weather, and Nepali Patro.
          </p>
        </div>
        <Link
          href="/admin/articles/new"
          className="rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)]"
        >
          + New Article
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 transition-colors hover:border-[var(--color-primary)]"
          >
            <div className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
              {c.label}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--color-primary)]">{c.value}</div>
          </Link>
        ))}
      </div>

      <section className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Recent Administrative Activity</h2>
          <Link href="/admin/audit-logs" className="text-xs font-medium text-[var(--color-primary)] hover:underline">
            View all logs
          </Link>
        </div>
        {recentLogs.length === 0 ? (
          <p className="text-sm text-[var(--color-text-muted)]">No audit activity recorded yet.</p>
        ) : (
          <div className="divide-y divide-[var(--color-border)] text-sm">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="font-medium">{log.action}</span>
                  <span className="ml-2 text-xs text-[var(--color-text-muted)]">
                    {log.entityType} · {log.user?.name || "System"}
                  </span>
                </div>
                <span className="text-xs text-[var(--color-text-muted)]">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
