"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Eye, Film, Search, Trash2, Upload, X } from "lucide-react";
import { cmsMediaService } from "@/services/cms.service";
import { CmsMedia, CmsMediaType } from "@/services/cms.types";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import {
  AdminPagination,
  AlertBanner,
  ConfirmDialog,
  EmptyState,
  PageHeader,
} from "@/components/admin/AdminPrimitives";

function formatBytes(bytes: string | number) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminMediaPage() {
  const { user } = useAdminAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<CmsMedia[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [mediaType, setMediaType] = useState<CmsMediaType | "">("");

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<CmsMedia | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsMedia | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await cmsMediaService.list({
        page,
        limit: 16,
        media_type: mediaType,
        search,
      });
      setItems(res.data);
      setTotalPages(res.pagination?.totalPages ?? 1);
      setTotal(res.pagination?.total ?? res.data.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load media library.");
    } finally {
      setLoading(false);
    }
  }, [page, mediaType, search]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 150);
    return () => clearTimeout(t);
  }, [load]);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSuccess(null);
    setUploading(true);
    setProgress(0);
    try {
      await cmsMediaService.upload(file, setProgress);
      setSuccess(`Uploaded "${file.name}".`);
      setPage(1);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function copyUrl(item: CmsMedia) {
    try {
      await navigator.clipboard.writeText(item.file_url);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError("Failed to copy URL to clipboard.");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    setSuccess(null);
    try {
      await cmsMediaService.remove(deleteTarget.id);
      setDeleteTarget(null);
      setSuccess("Media file deleted.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cannot delete media file.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Media Library"
        description={`${total} uploaded file${total === 1 ? "" : "s"}. Files referenced by posts cannot be deleted.`}
        actions={
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
              onChange={(e) => void handleFileSelect(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded bg-[#0B4EA2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#083F85] disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" />
              {uploading ? `Uploading ${progress}%` : "Upload File"}
            </button>
          </>
        }
      />

      {uploading && (
        <div className="mb-4 rounded border border-[#E2E8F0] bg-[#FFFFFF] p-3">
          <div className="mb-1 flex justify-between text-xs font-medium text-[#0F172A]">
            <span>Uploading file...</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded bg-[#E2E8F0]">
            <div className="h-full bg-[#0B4EA2] transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <div className="mb-4 space-y-2">
        {error && <AlertBanner type="error" message={error} />}
        {success && <AlertBanner type="success" message={success} />}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2 rounded border border-[#E2E8F0] bg-[#FFFFFF] p-3">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by filename..."
            className="w-full rounded border border-[#E2E8F0] py-1.5 pl-8 pr-2.5 text-xs text-[#0F172A] outline-none focus:border-[#0B4EA2]"
          />
        </div>

        <select
          aria-label="Filter by media type"
          value={mediaType}
          onChange={(e) => {
            setPage(1);
            setMediaType(e.target.value as CmsMediaType | "");
          }}
          className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs text-[#0F172A]"
        >
          <option value="">All Types</option>
          <option value="image">Images</option>
          <option value="video">Videos</option>
        </select>
      </div>

      {loading ? (
        <div className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-xs text-[#64748B]">
          Loading media...
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No media files found"
          description="Upload images (JPEG, PNG, WebP, AVIF) or videos (MP4, WebM, MOV)."
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded border border-[#E2E8F0] bg-[#FFFFFF]"
            >
              <button
                type="button"
                onClick={() => setPreviewItem(item)}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#F1F5F9] text-left"
              >
                {item.media_type === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.file_url}
                    alt={item.file_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#475569]">
                    <Film className="h-6 w-6" />
                    <span className="text-[11px] font-medium">Video</span>
                  </div>
                )}
              </button>
              <div className="flex flex-1 flex-col justify-between p-2.5">
                <div>
                  <div className="truncate text-xs font-semibold text-[#0F172A]" title={item.file_name}>
                    {item.file_name}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#64748B]">
                    {item.media_type.toUpperCase()} · {formatBytes(item.file_size)}
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-[#E2E8F0] pt-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      title="Preview"
                      className="rounded border border-[#E2E8F0] p-1 text-[#475569] hover:border-[#0B4EA2] hover:text-[#0B4EA2]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void copyUrl(item)}
                      title="Copy URL"
                      className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] px-2 py-1 text-[11px] font-medium text-[#475569] hover:border-[#0B4EA2] hover:text-[#0B4EA2]"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3 w-3 text-[#059669]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          URL
                        </>
                      )}
                    </button>
                  </div>
                  {user?.role === "admin" && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      title="Delete"
                      className="rounded border border-[#E2E8F0] p-1 text-[#475569] hover:border-[#DC2626] hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminPagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded border border-[#E2E8F0] bg-[#FFFFFF]">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
              <div className="truncate text-sm font-bold text-[#0F172A]">{previewItem.file_name}</div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded p-1 text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex max-h-[70vh] items-center justify-center bg-[#0F172A] p-4">
              {previewItem.media_type === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewItem.file_url}
                  alt={previewItem.file_name}
                  className="max-h-[60vh] max-w-full object-contain"
                />
              ) : (
                <video src={previewItem.file_url} controls className="max-h-[60vh] max-w-full" />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B]">
              <span className="truncate font-mono">{previewItem.file_url}</span>
              <button
                type="button"
                onClick={() => void copyUrl(previewItem)}
                className="rounded border border-[#E2E8F0] px-3 py-1 font-medium text-[#0F172A] hover:border-[#0B4EA2]"
              >
                Copy URL
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media File"
        message={`Delete "${deleteTarget?.file_name ?? ""}"? If this file is referenced by any post, deletion will be rejected.`}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
