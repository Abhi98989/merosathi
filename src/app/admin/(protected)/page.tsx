"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FilePlus2, FileText, FileClock, FolderTree, Image as ImageIcon } from "lucide-react";
import { cmsDashboardService } from "@/services/cms.service";
import { CmsDashboardStats, CmsRecentPosts } from "@/services/cms.types";
import {
  AlertBanner,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";

function formatShortDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<CmsDashboardStats | null>(null);
  const [recent, setRecent] = useState<CmsRecentPosts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([cmsDashboardService.getStats(), cmsDashboardService.getRecentPosts()])
      .then(([s, r]) => {
        if (!active) return;
        setStats(s);
        setRecent(r);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const kpis = [
    {
      label: "Published Posts",
      value: stats?.published_posts ?? 0,
      icon: FileText,
      href: "/admin/posts?status=published",
    },
    {
      label: "Draft Posts",
      value: stats?.draft_posts ?? 0,
      icon: FileClock,
      href: "/admin/posts?status=draft",
    },
    {
      label: "Categories",
      value: stats?.total_categories ?? 0,
      icon: FolderTree,
      href: "/admin/categories",
    },
    {
      label: "Uploaded Media",
      value: stats?.total_media ?? 0,
      icon: ImageIcon,
      href: "/admin/media",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Editorial overview synced directly with PostgreSQL."
        actions={
          <Link
            href="/admin/posts/create"
            className="inline-flex items-center gap-1.5 rounded bg-[#0B4EA2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#083F85]"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            Create Post
          </Link>
        }
      />

      {error && (
        <div className="mb-4">
          <AlertBanner type="error" message={error} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-4 hover:border-[#0B4EA2]"
            >
              <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
                <span>{kpi.label}</span>
                <Icon className="h-4 w-4 text-[#64748B]" />
              </div>
              <div className="mt-2 text-2xl font-bold text-[#0F172A]">
                {loading ? "—" : kpi.value}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded border border-[#E2E8F0] bg-[#FFFFFF]">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
            <h2 className="text-sm font-bold text-[#0F172A]">Recently Published</h2>
            <Link href="/admin/posts?status=published" className="text-xs font-medium text-[#0B4EA2] hover:underline">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="p-4 text-xs text-[#64748B]">Loading posts...</div>
          ) : !recent?.recentlyPublished.length ? (
            <div className="p-4">
              <EmptyState title="No published posts yet" description="Publish your first article to see it here." />
            </div>
          ) : (
            <ul className="divide-y divide-[#E2E8F0]">
              {recent.recentlyPublished.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/posts/${item.id}/edit`}
                      className="block truncate text-sm font-semibold text-[#0F172A] hover:text-[#0B4EA2]"
                    >
                      {item.title || "Untitled Post"}
                    </Link>
                    <div className="mt-0.5 text-[11px] text-[#64748B]">
                      {item.category_name} · {item.author_name} · {formatShortDate(item.published_at)}
                    </div>
                  </div>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded border border-[#E2E8F0] bg-[#FFFFFF]">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
            <h2 className="text-sm font-bold text-[#0F172A]">Recently Updated Drafts</h2>
            <Link href="/admin/posts?status=draft" className="text-xs font-medium text-[#0B4EA2] hover:underline">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="p-4 text-xs text-[#64748B]">Loading drafts...</div>
          ) : !recent?.recentlyUpdatedDrafts.length ? (
            <div className="p-4">
              <EmptyState title="No drafts in progress" description="Saved drafts will appear here." />
            </div>
          ) : (
            <ul className="divide-y divide-[#E2E8F0]">
              {recent.recentlyUpdatedDrafts.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/posts/${item.id}/edit`}
                      className="block truncate text-sm font-semibold text-[#0F172A] hover:text-[#0B4EA2]"
                    >
                      {item.title || "Untitled Draft"}
                    </Link>
                    <div className="mt-0.5 text-[11px] text-[#64748B]">
                      {item.category_name} · {item.author_name} · Updated {formatShortDate(item.updated_at)}
                    </div>
                  </div>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
