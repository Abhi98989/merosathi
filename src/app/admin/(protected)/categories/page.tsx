"use client";

import { FormEvent, useEffect, useState } from "react";

interface CategoryRow {
  id: string;
  sortOrder: number;
  isActive: boolean;
  translations: Array<{ language: "NE" | "EN"; name: string; slug: string }>;
  _count?: { articles: number };
}

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<CategoryRow[]>([]);
  const [nameNe, setNameNe] = useState("");
  const [slugNe, setSlugNe] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [slugEn, setSlugEn] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/categories");
    const json = await res.json();
    if (json.success) setItems(json.data);
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nameNe, slugNe, nameEn, slugEn, sortOrder, isActive: true }),
    });
    const json = await res.json();
    if (json.success) {
      setNameNe("");
      setSlugNe("");
      setNameEn("");
      setSlugEn("");
      setMessage("Category created.");
      await load();
    } else {
      setMessage(json?.error?.message || "Failed to create category");
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Categories (Bilingual)</h1>

      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5 sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          required
          placeholder="Nepali Name (e.g. शिक्षा)"
          value={nameNe}
          onChange={(e) => setNameNe(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Nepali Slug (siksha)"
          value={slugNe}
          onChange={(e) => setSlugNe(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-xs"
        />
        <input
          required
          placeholder="English Name (Education)"
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="English Slug (education)"
          value={slugEn}
          onChange={(e) => setSlugEn(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-xs"
        />
        <div className="flex gap-2">
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
            className="w-20 rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-2 text-sm"
          />
          <button
            type="submit"
            className="flex-1 rounded bg-[var(--color-primary)] px-3 py-2 text-sm font-semibold text-[var(--color-primary-foreground)]"
          >
            Add
          </button>
        </div>
        {message && <p className="text-xs text-[var(--color-primary)] sm:col-span-5">{message}</p>}
      </form>

      <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface)] text-xs uppercase text-[var(--color-text-muted)]">
            <tr>
              <th className="px-4 py-3">Nepali</th>
              <th className="px-4 py-3">English</th>
              <th className="px-4 py-3">Articles</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {items.map((c) => {
              const ne = c.translations.find((t) => t.language === "NE");
              const en = c.translations.find((t) => t.language === "EN");
              return (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{ne?.name}</div>
                    <div className="font-mono text-xs text-[var(--color-text-muted)]">/{ne?.slug}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{en?.name}</div>
                    <div className="font-mono text-xs text-[var(--color-text-muted)]">/{en?.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{c._count?.articles ?? 0}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      className="text-xs font-medium text-[var(--color-danger)] hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
