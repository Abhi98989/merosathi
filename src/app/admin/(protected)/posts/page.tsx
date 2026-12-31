"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, FilePlus2, Pencil, Search, Trash2 } from "lucide-react";
import { cmsCategoriesService, cmsPostsService } from "@/services/cms.service";
import { CmsCategory, CmsPost, CmsPostStatus } from "@/services/cms.types";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import {
  AdminPagination,
  AlertBanner,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function AdminPostsContent() {
  const { user } = useAdminAuth();
  const searchParams = useSearchParams();

  const [posts, setPosts] = useState<CmsPost[]>([]);
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState<CmsPostStatus | "">(
    (searchParams.get("status") as CmsPostStatus) || ""
  );
  const [lang, setLang] = useState<"en" | "ne" | "both" | "">("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsPost | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    cmsCategoriesService
      .list()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await cmsPostsService.list({
        page,
        limit: 10,
        status,
        category_id: categoryId,
        lang,
        sort,
        search,
      });
      setPosts(res.data);
      setTotalPages(res.pagination?.totalPages ?? 1);
      setTotal(res.pagination?.total ?? res.data.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load posts.");
    } finally {
      setLoading(false);
    }
  }, [page, status, categoryId, lang, sort, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadPosts();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadPosts]);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await cmsPostsService.remove(deleteTarget.id);
      setDeleteTarget(null);
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete post.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Posts"
        description={`${total} total article${total === 1 ? "" : "s"} in the CMS.`}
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

      <div className="mb-4 grid grid-cols-1 gap-2 rounded border border-[#E2E8F0] bg-[#FFFFFF] p-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by title..."
            className="w-full rounded border border-[#E2E8F0] py-1.5 pl-8 pr-2.5 text-xs text-[#0F172A] outline-none focus:border-[#0B4EA2]"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryId}
          onChange={(e) => {
            setPage(1);
            setCategoryId(e.target.value);
          }}
          className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs text-[#0F172A]"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value as CmsPostStatus | "");
          }}
          className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs text-[#0F172A]"
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>

        <select
          aria-label="Filter by language"
          value={lang}
          onChange={(e) => {
            setPage(1);
            setLang(e.target.value as "en" | "ne" | "both" | "");
          }}
          className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs text-[#0F172A]"
        >
          <option value="">All Languages</option>
          <option value="both">Bilingual (EN + NE)</option>
          <option value="en">English (EN)</option>
          <option value="ne">Nepali (NE)</option>
        </select>

        <select
          aria-label="Sort posts"
          value={sort}
          onChange={(e) => {
            setPage(1);
            setSort(e.target.value as "newest" | "oldest");
          }}
          className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs text-[#0F172A]"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {loading ? (
        <div className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-xs text-[#64748B]">
          Loading posts...
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          title="No posts found"
          description="Try adjusting your filters or create a new article."
          action={
            <Link
              href="/admin/posts/create"
              className="inline-flex items-center gap-1.5 rounded bg-[#0B4EA2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#083F85]"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              Create Post
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded border border-[#E2E8F0] bg-[#FFFFFF]">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                <th className="px-3.5 py-2.5">Post</th>
                <th className="px-3.5 py-2.5">Category</th>
                <th className="px-3.5 py-2.5">Languages</th>
                <th className="px-3.5 py-2.5">Status</th>
                <th className="px-3.5 py-2.5">Author</th>
                <th className="px-3.5 py-2.5">Date</th>
                <th className="px-3.5 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {posts.map((post) => {
                const en = post.translations.find((t) => t.language_code === "en");
                const ne = post.translations.find((t) => t.language_code === "ne");
                const primaryTitle = en?.title || ne?.title || "Untitled";
                return (
                  <tr key={post.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-3.5 py-2.5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-14 shrink-0 overflow-hidden rounded border border-[#E2E8F0] bg-[#F1F5F9]">
                          {post.featured_image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={post.featured_image_url}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] text-[#94A3B8]">
                              No img
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 max-w-xs">
                          <Link
                            href={`/admin/posts/${post.id}/edit`}
                            className="block truncate font-semibold text-[#0F172A] hover:text-[#0B4EA2]"
                          >
                            {primaryTitle}
                          </Link>
                          {en && ne && (
                            <div className="truncate text-[11px] text-[#64748B]">{ne.title}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5 text-[#475569]">{post.category_name}</td>
                    <td className="px-3.5 py-2.5">
                      <div className="flex gap-1">
                        {en && (
                          <span className="rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0B4EA2]">
                            EN
                          </span>
                        )}
                        {ne && (
                          <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#0F172A]">
                            NE
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <StatusBadge status={post.status} />
                    </td>
                    <td className="px-3.5 py-2.5 text-[#475569]">{post.author_name}</td>
                    <td className="px-3.5 py-2.5 text-[#64748B]">
                      {formatDate(post.published_at || post.updated_at)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/admin/posts/${post.id}/preview`}
                          title="Preview"
                          className="rounded border border-[#E2E8F0] p-1.5 text-[#475569] hover:border-[#0B4EA2] hover:text-[#0B4EA2]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          href={`/admin/posts/${post.id}/edit`}
                          title="Edit"
                          className="rounded border border-[#E2E8F0] p-1.5 text-[#475569] hover:border-[#0B4EA2] hover:text-[#0B4EA2]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>
                        {user?.role === "admin" && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(post)}
                            title="Delete"
                            className="rounded border border-[#E2E8F0] p-1.5 text-[#475569] hover:border-[#DC2626] hover:text-[#DC2626]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AdminPagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Post"
        message="This will permanently delete this post and all of its translations. This action cannot be undone."
        confirmLabel="Delete Post"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

export default function AdminPostsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-xs text-[#64748B]">
          Loading posts...
        </div>
      }
    >
      <AdminPostsContent />
    </Suspense>
  );
}
