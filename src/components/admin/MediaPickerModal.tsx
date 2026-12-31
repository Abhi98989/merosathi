"use client";

import { useEffect, useState } from "react";
import { Upload, X } from "lucide-react";
import { CmsMedia, CmsMediaType } from "@/services/cms.types";
import { cmsMediaService } from "@/services/cms.service";

export function MediaPickerModal({
  open,
  mediaTypeFilter,
  onClose,
  onSelect,
}: {
  open: boolean;
  mediaTypeFilter?: CmsMediaType;
  onClose: () => void;
  onSelect: (media: CmsMedia) => void;
}) {
  const [items, setItems] = useState<CmsMedia[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await cmsMediaService.list({
        page: 1,
        limit: 40,
        media_type: mediaTypeFilter,
      });
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load media");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (open) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mediaTypeFilter]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setProgress(0);
    setError(null);
    try {
      const uploaded = await cmsMediaService.upload(file, setProgress);
      setItems((prev) => [uploaded, ...prev]);
      onSelect(uploaded);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded border border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
          <h2 className="text-sm font-bold text-[#0F172A]">Select Media</h2>
          <div className="flex items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[#0B4EA2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#083F85]">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? `Uploading ${progress}%` : "Upload New"}</span>
              <input
                type="file"
                accept={
                  mediaTypeFilter === "image"
                    ? "image/jpeg,image/png,image/webp,image/avif"
                    : "image/*,video/mp4,video/webm,video/quicktime"
                }
                onChange={handleFileChange}
                disabled={uploading}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#E2E8F0] text-[#64748B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {error && (
            <div className="mb-3 rounded border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#DC2626]">
              {error}
            </div>
          )}
          {loading ? (
            <div className="py-10 text-center text-xs text-[#64748B]">Loading media library...</div>
          ) : items.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#64748B]">
              No media uploaded yet. Upload a file above.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {items.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onSelect(m);
                    onClose();
                  }}
                  className="group overflow-hidden rounded border border-[#E2E8F0] bg-[#F8FAFC] text-left hover:border-[#0B4EA2]"
                >
                  {m.media_type === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.file_url}
                      alt={m.file_name}
                      className="h-24 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-24 items-center justify-center bg-slate-900 text-xs font-semibold text-white">
                      VIDEO
                    </div>
                  )}
                  <div className="truncate px-2 py-1.5 text-[11px] font-medium text-[#0F172A]">
                    {m.file_name}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
