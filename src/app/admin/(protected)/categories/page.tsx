"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { FolderPlus, Pencil, Search, Trash2, X } from "lucide-react";
import { cmsCategoriesService } from "@/services/cms.service";
import { CmsCategory } from "@/services/cms.types";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import {
  AlertBanner,
  ConfirmDialog,
  EmptyState,
  PageHeader,
} from "@/components/admin/AdminPrimitives";

function slugify(str: string) {
  return str
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminCategoriesPage() {
  const { user } = useAdminAuth();
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CmsCategory | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CmsCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await cmsCategoriesService.list();
      setCategories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        (c.description ?? "").toLowerCase().includes(q)
    );
  }, [categories, search]);

  function openCreate() {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
    setError(null);
    setSuccess(null);
    setFormOpen(true);
  }

  function openEdit(cat: CmsCategory) {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description ?? "");
    setError(null);
    setSuccess(null);
    setFormOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        description: description.trim() || null,
      };
      if (editing) {
        await cmsCategoriesService.update(editing.id, payload);
        setSuccess("Category updated.");
      } else {
        await cmsCategoriesService.create(payload);
        setSuccess("Category created.");
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save category.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    setSuccess(null);
    try {
      await cmsCategoriesService.remove(deleteTarget.id);
      setDeleteTarget(null);
      setSuccess("Category deleted.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cannot delete category.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Organize articles into editorial sections. Categories with linked posts cannot be deleted."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded bg-[#0B4EA2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#083F85]"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            New Category
          </button>
        }
      />

      <div className="mb-4 space-y-2">
        {error && <AlertBanner type="error" message={error} />}
        {success && <AlertBanner type="success" message={success} />}
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-5 rounded border border-[#E2E8F0] bg-[#FFFFFF] p-4"
        >
          <div className="mb-3 flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <h2 className="text-sm font-bold text-[#0F172A]">
              {editing ? `Edit Category: ${editing.name}` : "Create Category"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded p-1 text-[#64748B] hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!editing) setSlug(slugify(val));
                }}
                placeholder="e.g. Travel"
                className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A] outline-none focus:border-[#0B4EA2]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="travel"
                className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A] outline-none focus:border-[#0B4EA2]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short editorial description..."
                className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A] outline-none focus:border-[#0B4EA2]"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded bg-[#0B4EA2] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#083F85] disabled:opacity-60"
            >
              {saving ? "Saving..." : editing ? "Save Changes" : "Create Category"}
            </button>
          </div>
        </form>
      )}

      <div className="mb-4 rounded border border-[#E2E8F0] bg-[#FFFFFF] p-3">
        <div className="relative max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="w-full rounded border border-[#E2E8F0] py-1.5 pl-8 pr-2.5 text-xs text-[#0F172A] outline-none focus:border-[#0B4EA2]"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-xs text-[#64748B]">
          Loading categories...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No categories found"
          description="Create a category to classify your articles."
        />
      ) : (
        <div className="overflow-x-auto rounded border border-[#E2E8F0] bg-[#FFFFFF]">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Slug</th>
                <th className="px-4 py-2.5">Description</th>
                <th className="px-4 py-2.5">Posts</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-2.5 font-semibold text-[#0F172A]">{cat.name}</td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-[#64748B]">{cat.slug}</td>
                  <td className="max-w-xs truncate px-4 py-2.5 text-[#475569]">
                    {cat.description || "—"}
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-[#0F172A]">
                    {cat.post_count ?? 0}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        title="Edit"
                        className="rounded border border-[#E2E8F0] p-1.5 text-[#475569] hover:border-[#0B4EA2] hover:text-[#0B4EA2]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {user?.role === "admin" && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          title="Delete"
                          className="rounded border border-[#E2E8F0] p-1.5 text-[#475569] hover:border-[#DC2626] hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name ?? ""}"? If any posts still reference this category, deletion will be blocked.`}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
