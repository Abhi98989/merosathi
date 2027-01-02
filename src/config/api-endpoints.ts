/**
 * Global API Configuration & Endpoint Registry
 * Single source of truth for all frontend-to-backend and Next.js utility API routes.
 */
export class ApiConfig {
  static readonly CMS_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000/api/v1";

  static readonly AUTH = {
    PREFIX: "/auth/",
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
    CHANGE_PASSWORD: "/auth/change-password",
  } as const;

  static readonly DASHBOARD = {
    STATS: "/admin/dashboard/stats",
    RECENT_POSTS: "/admin/dashboard/recent-posts",
  } as const;

  static readonly POSTS = {
    ADMIN_BASE: "/admin/posts",
    ADMIN_BY_ID: (id: string) => `/admin/posts/${encodeURIComponent(id)}`,
    ADMIN_STATUS: (id: string) => `/admin/posts/${encodeURIComponent(id)}/status`,
    PUBLIC_BASE: "/posts",
    PUBLIC_BY_SLUG: (slug: string) => `/posts/${encodeURIComponent(slug)}`,
  } as const;

  static readonly CATEGORIES = {
    ADMIN_BASE: "/admin/categories",
    ADMIN_BY_ID: (id: string) => `/admin/categories/${encodeURIComponent(id)}`,
    PUBLIC_BASE: "/categories",
    PUBLIC_BY_SLUG: (slug: string) => `/categories/${encodeURIComponent(slug)}`,
  } as const;

  static readonly MEDIA = {
    ADMIN_BASE: "/admin/media",
    ADMIN_BY_ID: (id: string) => `/admin/media/${encodeURIComponent(id)}`,
  } as const;

  static readonly USERS = {
    ADMIN_BASE: "/admin/users",
    ADMIN_BY_ID: (id: string) => `/admin/users/${encodeURIComponent(id)}`,
    ADMIN_STATUS: (id: string) => `/admin/users/${encodeURIComponent(id)}/status`,
  } as const;

  static readonly SETTINGS = {
    ADMIN_BASE: "/admin/settings",
  } as const;

  static readonly PROFILE = {
    ADMIN_BASE: "/admin/profile",
  } as const;

  static readonly UTILITIES = {
    CALENDAR: (year: number, month: number) =>
      `/api/v1/calendar?year=${encodeURIComponent(String(year))}&month=${encodeURIComponent(String(month))}`,
    WEATHER: (district: string) => `/api/v1/weather?district=${encodeURIComponent(district)}`,
  } as const;

  static url(path: string): string {
    return `${ApiConfig.CMS_BASE_URL}${path}`;
  }

  static withQuery(
    path: string,
    params: Record<string, string | number | undefined | null>
  ): string {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && String(value).trim() !== "") {
        qs.set(key, String(value).trim());
      }
    }
    const queryString = qs.toString();
    return queryString ? `${path}?${queryString}` : path;
  }
}
