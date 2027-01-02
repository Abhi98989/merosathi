import { ApiConfig } from "@/config/api-endpoints";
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
    const res = await apiRequest<{ token: string; user: CmsUser }>(ApiConfig.AUTH.LOGIN, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.data.token);
    return res.data;
  },

  async logout() {
    await apiRequest(ApiConfig.AUTH.LOGOUT, { method: "POST" }).catch(() => {});
    setStoredToken(null);
  },

  async me() {
    const res = await apiRequest<CmsUser>(ApiConfig.AUTH.ME);
    return res.data;
  },

  async changePassword(current_password: string, new_password: string) {
    return apiRequest(ApiConfig.AUTH.CHANGE_PASSWORD, {
      method: "POST",
      body: JSON.stringify({ current_password, new_password }),
    });
  },
};

export const cmsDashboardService = {
  async getStats() {
    const res = await apiRequest<CmsDashboardStats>(ApiConfig.DASHBOARD.STATS);
    return res.data;
  },
  async getRecentPosts() {
    const res = await apiRequest<CmsRecentPosts>(ApiConfig.DASHBOARD.RECENT_POSTS);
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
    const path = ApiConfig.withQuery(ApiConfig.POSTS.ADMIN_BASE, {
      page: params.page,
      limit: params.limit,
      status: params.status || undefined,
      category_id: params.category_id || undefined,
      lang: params.lang || undefined,
      sort: params.sort,
      search: params.search,
    });
    return apiRequest<CmsPost[]>(path);
  },

  async getById(id: string) {
    const res = await apiRequest<CmsPost>(ApiConfig.POSTS.ADMIN_BY_ID(id));
    return res.data;
  },

  async create(payload: Record<string, unknown>) {
    const res = await apiRequest<CmsPost>(ApiConfig.POSTS.ADMIN_BASE, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async update(id: string, payload: Record<string, unknown>) {
    const res = await apiRequest<CmsPost>(ApiConfig.POSTS.ADMIN_BY_ID(id), {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateStatus(id: string, status: CmsPostStatus) {
    const res = await apiRequest<CmsPost>(ApiConfig.POSTS.ADMIN_STATUS(id), {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    return res.data;
  },

  async remove(id: string) {
    return apiRequest(ApiConfig.POSTS.ADMIN_BY_ID(id), { method: "DELETE" });
  },
};

export const cmsCategoriesService = {
  async list() {
    const res = await apiRequest<CmsCategory[]>(ApiConfig.CATEGORIES.ADMIN_BASE);
    return res.data;
  },
  async create(payload: { name: string; slug?: string; description?: string | null }) {
    const res = await apiRequest<CmsCategory>(ApiConfig.CATEGORIES.ADMIN_BASE, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
  async update(id: string, payload: { name: string; slug?: string; description?: string | null }) {
    const res = await apiRequest<CmsCategory>(ApiConfig.CATEGORIES.ADMIN_BY_ID(id), {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
  async remove(id: string) {
    return apiRequest(ApiConfig.CATEGORIES.ADMIN_BY_ID(id), { method: "DELETE" });
  },
};

export const cmsMediaService = {
  async list(params: { page?: number; limit?: number; media_type?: CmsMediaType | ""; search?: string }) {
    const path = ApiConfig.withQuery(ApiConfig.MEDIA.ADMIN_BASE, {
      page: params.page,
      limit: params.limit,
      media_type: params.media_type || undefined,
      search: params.search,
    });
    return apiRequest<CmsMedia[]>(path);
  },
  async upload(file: File, onProgress: (pct: number) => void) {
    const res = await uploadWithProgress<CmsMedia>(ApiConfig.MEDIA.ADMIN_BASE, file, onProgress);
    return res.data;
  },
  async remove(id: string) {
    return apiRequest(ApiConfig.MEDIA.ADMIN_BY_ID(id), { method: "DELETE" });
  },
};

export const cmsUsersService = {
  async list() {
    const res = await apiRequest<CmsUser[]>(ApiConfig.USERS.ADMIN_BASE);
    return res.data;
  },
  async create(payload: { name: string; email: string; password: string; role: CmsRole }) {
    const res = await apiRequest<CmsUser>(ApiConfig.USERS.ADMIN_BASE, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
  async update(id: string, payload: { name?: string; role?: CmsRole; password?: string }) {
    const res = await apiRequest<CmsUser>(ApiConfig.USERS.ADMIN_BY_ID(id), {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
  async toggleStatus(id: string, is_active: boolean) {
    const res = await apiRequest<CmsUser>(ApiConfig.USERS.ADMIN_STATUS(id), {
      method: "PATCH",
      body: JSON.stringify({ is_active }),
    });
    return res.data;
  },
};

export const cmsSettingsService = {
  async get() {
    const res = await apiRequest<Record<string, unknown>>(ApiConfig.SETTINGS.ADMIN_BASE);
    return res.data;
  },
  async update(payload: Record<string, unknown>) {
    const res = await apiRequest<Record<string, unknown>>(ApiConfig.SETTINGS.ADMIN_BASE, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};

export const cmsProfileService = {
  async get() {
    const res = await apiRequest<CmsUser>(ApiConfig.PROFILE.ADMIN_BASE);
    return res.data;
  },
  async updateName(name: string) {
    const res = await apiRequest<CmsUser>(ApiConfig.PROFILE.ADMIN_BASE, {
      method: "PUT",
      body: JSON.stringify({ name }),
    });
    return res.data;
  },
};
