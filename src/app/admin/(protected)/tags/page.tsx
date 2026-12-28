"use client";

import { FormEvent, useEffect, useState } from "react";

interface TagRow {
  id: string;
  nameNe: string;
  nameEn: string;
  slugNe: string;
  slugEn: string;
  _count?: { articles: number };
}

export default function AdminTagsPage() {
  const [items, setItems] = useState<TagRow[]>([]);
  const [nameNe, setNameNe] = useState("");
  const [slugNe, setSlugNe] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [slugEn, setSlugEn] = useState("");

  async function load() {
    const res = await fetch("/api/admin/tags");
    const json = await res.json();
    if (json.success) setItems(json.data);
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nameNe, slugNe, nameEn, slugEn }),
    });
    if (res.ok) {
      setNameNe("");
      setSlugNe("");
      setNameEn("");
      setSlugEn("");
      await load();
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/tags?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tags</h1>
      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5 sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          required
          placeholder="Nepali Name"
          value={nameNe}
          onChange={(e) => setNameNe(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Nepali Slug"
          value={slugNe}
          onChange={(e) => setSlugNe(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-xs"
        />
        <input
          required
          placeholder="English Name"
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="English Slug"
          value={slugEn}
          onChange={(e) => setSlugEn(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-xs"
        />
        <button
          type="submit"
          className="rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-primary-foreground)]"
        >
          Add Tag
        </button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((t) => (
          <div
            key={t.id}
            className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
          >
            <div>
              <div className="font-semibold">
                {t.nameNe} / {t.nameEn}
              </div>
              <div className="font-mono text-xs text-[var(--color-text-muted)]">
                {t.slugNe} · {t.slugEn} ({t._count?.articles ?? 0})
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(t.id)}
              className="text-xs font-medium text-[var(--color-danger)] hover:underline"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
