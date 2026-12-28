"use client";

import { FormEvent, useEffect, useState } from "react";

interface MediaRow {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  altTextEn: string | null;
}

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaRow[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [altTextNe, setAltTextNe] = useState("");
  const [altTextEn, setAltTextEn] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/media");
    const json = await res.json();
    if (json.success) setItems(json.data);
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setStatus(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("altTextNe", altTextNe);
      fd.append("altTextEn", altTextEn);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = await res.json();
      if (json.success) {
        setFile(null);
        setAltTextNe("");
        setAltTextEn("");
        setStatus("Uploaded successfully.");
        await load();
      } else {
        setStatus(json?.error?.message || "Upload failed");
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Media Library</h1>
      <form
        onSubmit={handleUpload}
        className="grid gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          required
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-xs"
        />
        <input
          placeholder="Nepali Alt Text"
          value={altTextNe}
          onChange={(e) => setAltTextNe(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <input
          placeholder="English Alt Text"
          value={altTextEn}
          onChange={(e) => setAltTextEn(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={uploading}
          className="rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-primary-foreground)] disabled:opacity-60"
        >
          {uploading ? "Uploading..." : "Upload Image"}
        </button>
        {status && <p className="text-xs text-[var(--color-primary)] sm:col-span-4">{status}</p>}
      </form>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {items.map((m) => (
          <div
            key={m.id}
            className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.url} alt={m.altTextEn || m.originalName} className="h-36 w-full object-cover" />
            <div className="p-3 text-xs">
              <div className="truncate font-semibold">{m.originalName}</div>
              <div className="text-[var(--color-text-muted)]">
                {Math.round(m.sizeBytes / 1024)} KB · {m.mimeType}
              </div>
              <div className="mt-2 flex items-center justify-between">
                <code className="truncate text-[10px] text-[var(--color-text-muted)]">{m.url}</code>
                <button
                  type="button"
                  onClick={() => handleDelete(m.id)}
                  className="ml-2 font-medium text-[var(--color-danger)] hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
