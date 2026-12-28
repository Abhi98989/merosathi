"use client";

import { FormEvent, useEffect, useState } from "react";

interface AuthorRow {
  id: string;
  slug: string;
  nameNe: string;
  nameEn: string;
  roleEn: string | null;
  _count?: { articles: number };
}

export default function AdminAuthorsPage() {
  const [items, setItems] = useState<AuthorRow[]>([]);
  const [slug, setSlug] = useState("");
  const [nameNe, setNameNe] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [roleEn, setRoleEn] = useState("");

  async function load() {
    const res = await fetch("/api/admin/authors");
    const json = await res.json();
    if (json.success) setItems(json.data);
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/authors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, nameNe, nameEn, roleEn, isActive: true }),
    });
    if (res.ok) {
      setSlug("");
      setNameNe("");
      setNameEn("");
      setRoleEn("");
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Authors</h1>
      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5 sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          required
          placeholder="Slug (ram-sharma)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-xs"
        />
        <input
          required
          placeholder="Nepali Name"
          value={nameNe}
          onChange={(e) => setNameNe(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="English Name"
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <input
          placeholder="Role (Senior Writer)"
          value={roleEn}
          onChange={(e) => setRoleEn(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-primary-foreground)]"
        >
          Add Author
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((a) => (
          <div
            key={a.id}
            className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
          >
            <div className="font-semibold">{a.nameEn}</div>
            <div className="text-sm text-[var(--color-text-secondary)]">{a.nameNe}</div>
            <div className="mt-1 text-xs text-[var(--color-text-muted)]">
              {a.roleEn || "Contributor"} · /{a.slug} · {a._count?.articles ?? 0} articles
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
