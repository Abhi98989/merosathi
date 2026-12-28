"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  FolderTree,
  Tags,
  Users,
  Image as ImageIcon,
  Calendar,
  Settings,
  ShieldCheck,
  History,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { ThemeSwitcher } from "@/components/controls/ThemeSwitcher";
import { PERMISSIONS } from "@/modules/auth/permissions";

interface AdminShellProps {
  user: {
    name: string;
    email: string;
    role: string;
    permissions: string[];
  };
  children: React.ReactNode;
}

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const permSet = new Set(user.permissions);

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, show: true },
    { href: "/admin/articles", label: "Articles", icon: FileText, show: true },
    {
      href: "/admin/categories",
      label: "Categories",
      icon: FolderTree,
      show: permSet.has(PERMISSIONS.CATEGORY_MANAGE),
    },
    {
      href: "/admin/tags",
      label: "Tags",
      icon: Tags,
      show: permSet.has(PERMISSIONS.TAG_MANAGE),
    },
    {
      href: "/admin/authors",
      label: "Authors",
      icon: Users,
      show: permSet.has(PERMISSIONS.AUTHOR_MANAGE),
    },
    {
      href: "/admin/media",
      label: "Media Library",
      icon: ImageIcon,
      show: permSet.has(PERMISSIONS.MEDIA_UPLOAD),
    },
    {
      href: "/admin/calendar",
      label: "Nepali Patro",
      icon: Calendar,
      show: permSet.has(PERMISSIONS.CALENDAR_MANAGE),
    },
    {
      href: "/admin/settings",
      label: "Site & Weather",
      icon: Settings,
      show: permSet.has(PERMISSIONS.SETTINGS_MANAGE),
    },
    {
      href: "/admin/users",
      label: "Users & Roles",
      icon: ShieldCheck,
      show: permSet.has(PERMISSIONS.USERS_MANAGE),
    },
    {
      href: "/admin/audit-logs",
      label: "Audit Logs",
      icon: History,
      show: permSet.has(PERMISSIONS.AUDIT_READ),
    },
  ].filter((item) => item.show);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <aside className="hidden w-64 shrink-0 border-r border-[var(--color-border)] bg-[var(--color-bg)] md:flex md:flex-col">
        <div className="flex h-16 items-center gap-2.5 border-b border-[var(--color-border)] px-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo.png" alt="Mero Digital Sathi" className="h-9 w-9 rounded-full object-contain" />
          <div className="leading-tight">
            <div className="text-sm font-bold text-[var(--color-primary)]">Mero Digital Sathi</div>
            <div className="text-xs text-[var(--color-text-muted)]">Editorial CMS</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-l-2 border-[var(--color-accent)]"
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--color-border)] p-4">
          <div className="text-sm font-semibold">{user.name}</div>
          <div className="text-xs text-[var(--color-text-muted)]">
            {user.role} · {user.email}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-bg)] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Admin Workspace
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/ne"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              View Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <ThemeSwitcher />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
