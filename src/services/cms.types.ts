export type CmsRole = "admin" | "editor";
export type CmsPostStatus = "draft" | "published" | "archived";
export type CmsLang = "en" | "ne";
export type CmsMediaType = "image" | "video";

export interface CmsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CmsUser {
  id: string;
  name: string;
  email: string;
  role: CmsRole;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CmsCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  post_count?: number;
  created_at: string;
  updated_at: string;
}

export interface CmsMedia {
  id: string;
  file_name: string;
  file_url: string;
  media_type: CmsMediaType;
  mime_type: string;
  file_size: string | number;
  uploaded_by: string | null;
  created_at: string;
}

export interface CmsPostTranslation {
  id?: string;
  post_id?: string;
  language_code: CmsLang;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  meta_title: string | null;
  meta_description: string | null;
}

export interface CmsPostMediaItem {
  id?: string;
  media_id: string;
  display_order: number;
  file_name?: string;
  file_url?: string;
  media_type?: CmsMediaType;
}

export interface CmsPost {
  id: string;
  category_id: string;
  category_name: string;
  category_slug: string;
  author_id: string;
  author_name: string;
  featured_image_id: string | null;
  featured_image_url: string | null;
  status: CmsPostStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  translations: CmsPostTranslation[];
  media: CmsPostMediaItem[];
}

export interface CmsDashboardStats {
  published_posts: number;
  draft_posts: number;
  archived_posts: number;
  total_categories: number;
  total_media: number;
  total_users: number;
}

export interface CmsRecentPostItem {
  id: string;
  title: string | null;
  status: CmsPostStatus;
  category_name: string;
  author_name: string;
  published_at: string | null;
  updated_at: string;
}

export interface CmsRecentPosts {
  recentlyPublished: CmsRecentPostItem[];
  recentlyUpdatedDrafts: CmsRecentPostItem[];
}
