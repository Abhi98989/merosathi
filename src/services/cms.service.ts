import { apiRequest, setStoredToken, uploadWithProgress } from "./api";
import {
  CmsCategory,
  CmsDashboardStats,
  CmsMedia,
  CmsMediaType,
  CmsPost,
  CmsPostStatus,
  CmsRecentPosts,
  CmsRole,
  CmsUser,
} from "./cms.types";

export const cmsAuthService = {
  async login(email: string, password: string) {
    const res = await apiRequest<{ token: string; user: CmsUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.data.token);
    return res.data;
  },

  async logout() {
    await apiRequest("/auth/logout", { method: "POST" }).catch(() => {});
    setStoredToken(null);
  },

  async me() {
    const res = await apiRequest<CmsUser>("/auth/me");
    return res.data;
  },

  async changePassword(current_password: string, new_password: string) {
    return apiRequest("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ current_password, new_password }),
    });
  },
};

export const cmsDashboardService = {
  async getStats() {
    const res = await apiRequest<CmsDashboardStats>("/admin/dashboard/stats");
    return res.data;
  },
  async getRecentPosts() {
    const res = await apiRequest<CmsRecentPosts>("/admin/dashboard/recent-posts");
    return res.data;
  },
};

export const cmsPostsService = {
  async list(params: {
    page?: number;
    limit?: number;
    status?: CmsPostStatus | "";
    category_id?: string;
    lang?: "en" | "ne" | "both" | "";
    sort?: "newest" | "oldest";
    search?: string;
  }) {
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    if (params.status) qs.set("status", params.status);
    if (params.category_id) qs.set("category_id", params.category_id);
    if (params.lang) qs.set("lang", params.lang);
    if (params.sort) qs.set("sort", params.sort);
    if (params.search?.trim()) qs.set("search", params.search.trim());
    return apiRequest<CmsPost[]>(`/admin/posts?${qs.toString()}`);
  },

  async getById(id: string) {
    const res = await apiRequest<CmsPost>(`/admin/posts/${id}`);
    return res.data;
  },

  async create(payload: Record<string, unknown>) {
    const res = await apiRequest<CmsPost>("/admin/posts", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async update(id: string, payload: Record<string, unknown>) {
    const res = await apiRequest<CmsPost>(`/admin/posts/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateStatus(id: string, status: CmsPostStatus) {
    const res = await apiRequest<CmsPost>(`/admin/posts/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    return res.data;
  },

  async remove(id: string) {
    return apiRequest(`/admin/posts/${id}`, { method: "DELETE" });
  },
};

export const cmsCategoriesService = {
  async list() {
    const res = await apiRequest<CmsCategory[]>("/admin/categories");
    return res.data;
  },
  async create(payload: { name: string; slug?: string; description?: string | null }) {
    const res = await apiRequest<CmsCategory>("/admin/categories", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
  async update(id: string, payload: { name: string; slug?: string; description?: string | null }) {
    const res = await apiRequest<CmsCategory>(`/admin/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
  async remove(id: string) {
    return apiRequest(`/admin/categories/${id}`, { method: "DELETE" });
  },
};

export const cmsMediaService = {
  async list(params: { page?: number; limit?: number; media_type?: CmsMediaType | ""; search?: string }) {
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    if (params.media_type) qs.set("media_type", params.media_type);
    if (params.search?.trim()) qs.set("search", params.search.trim());
    return apiRequest<CmsMedia[]>(`/admin/media?${qs.toString()}`);
  },
  async upload(file: File, onProgress: (pct: number) => void) {
    const res = await uploadWithProgress<CmsMedia>("/admin/media", file, onProgress);
    return res.data;
  },
  async remove(id: string) {
    return apiRequest(`/admin/media/${id}`, { method: "DELETE" });
  },
};

export const cmsUsersService = {
  async list() {
    const res = await apiRequest<CmsUser[]>("/admin/users");
    return res.data;
  },
  async create(payload: { name: string; email: string; password: string; role: CmsRole }) {
    const res = await apiRequest<CmsUser>("/admin/users", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
  async update(id: string, payload: { name?: string; role?: CmsRole; password?: string }) {
    const res = await apiRequest<CmsUser>(`/admin/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
  async toggleStatus(id: string, is_active: boolean) {
    const res = await apiRequest<CmsUser>(`/admin/users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ is_active }),
    });
    return res.data;
  },
};

export const cmsSettingsService = {
  async get() {
    const res = await apiRequest<Record<string, unknown>>("/admin/settings");
    return res.data;
  },
  async update(payload: Record<string, unknown>) {
    const res = await apiRequest<Record<string, unknown>>("/admin/settings", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};

export const cmsProfileService = {
  async get() {
    const res = await apiRequest<CmsUser>("/admin/profile");
    return res.data;
  },
  async updateName(name: string) {
    const res = await apiRequest<CmsUser>("/admin/profile", {
      method: "PUT",
      body: JSON.stringify({ name }),
    });
    return res.data;
  },
};
