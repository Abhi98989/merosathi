"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  FolderTree,
  Image as ImageIcon,
  Users,
  Settings,
  UserCircle,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { useAdminAuth } from "./AdminAuthContext";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading, logout } = useAdminAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-[#64748B]">
        Loading admin workspace...
      </div>
    );
  }

  if (!user) return null;

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, show: true },
    { href: "/admin/posts", label: "Posts", icon: FileText, show: true },
    { href: "/admin/categories", label: "Categories", icon: FolderTree, show: true },
    { href: "/admin/media", label: "Media Library", icon: ImageIcon, show: true },
    { href: "/admin/users", label: "Users", icon: Users, show: user.role === "admin" },
    { href: "/admin/settings", label: "Settings", icon: Settings, show: user.role === "admin" },
    { href: "/admin/profile", label: "Profile", icon: UserCircle, show: true },
  ].filter((i) => i.show);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#FFFFFF] text-[#0F172A]">
      <div className="flex h-14 items-center justify-between border-b border-[#E2E8F0] px-4">
        <Link href="/admin" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo.png"
            alt="Mero Digital Sathi"
            className="h-8 w-8 rounded-full object-contain"
          />
          <div className="leading-tight">
            <div className="text-sm font-bold text-[#0F172A]">Mero Digital Sathi</div>
            <div className="text-[11px] text-[#64748B]">Editorial CMS</div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation"
          className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#E2E8F0] text-[#64748B] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-[#EFF6FF] text-[#0B4EA2]"
                  : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#E2E8F0] p-3">
        <div className="truncate text-xs font-semibold text-[#0F172A]">{user.name}</div>
        <div className="truncate text-[11px] text-[#64748B]">
          {user.role.toUpperCase()} · {user.email}
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#475569] hover:border-[#DC2626] hover:text-[#DC2626]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-[#E2E8F0] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile/Tablet Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 max-w-[82vw] border-r border-[#E2E8F0] bg-[#FFFFFF]">
            {sidebarContent}
          </div>
          <button
            type="button"
            aria-label="Close overlay"
            onClick={() => setDrawerOpen(false)}
            className="flex-1 bg-slate-900/30"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E2E8F0] bg-[#FFFFFF] px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#E2E8F0] text-[#0F172A] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Admin Panel
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/ne"
              target="_blank"
              className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:border-[#0B4EA2] hover:text-[#0B4EA2]"
            >
              <span>View Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/admin/profile"
              className="hidden rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:border-[#0B4EA2] sm:inline-flex"
            >
              {user.name}
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
