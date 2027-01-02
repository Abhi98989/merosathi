"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CmsUser } from "@/services/cms.types";
import { cmsAuthService } from "@/services/cms.service";
import { getStoredToken } from "@/services/api";

interface AdminAuthContextValue {
  user: CmsUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<CmsUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    // Avoid noisy unauthenticated /auth/me 401 on the login screen when no token is present
    if (pathname === "/admin/login" && !getStoredToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await cmsAuthService.me();
      setUser(me);
    } catch {
      setUser(null);
      if (pathname !== "/admin/login") {
        router.replace("/admin/login");
      }
    } finally {
      setLoading(false);
    }
  }, [pathname, router]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    await cmsAuthService.logout();
    setUser(null);
    router.replace("/admin/login");
  }, [router]);

  return (
    <AdminAuthContext.Provider value={{ user, loading, refreshUser, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}
