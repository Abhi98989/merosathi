"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CmsCategory, CmsMedia, CmsPost, CmsPostStatus } from "@/services/cms.types";
import { cmsCategoriesService, cmsPostsService } from "@/services/cms.service";
import { stripCmsHtml } from "@/lib/sanitize-html";
import { AlertBanner } from "./AdminPrimitives";
import { RichTextEditor } from "./RichTextEditor";
import { MediaPickerModal } from "./MediaPickerModal";

interface LangDraft {
  enabled: boolean;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  meta_title: string;
  meta_description: string;
}

const emptyDraft = (enabled: boolean): LangDraft => ({
  enabled,
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  meta_title: "",
  meta_description: "",
});

function makeSlug(str: string): string {
  return str
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function PostEditor({ initialPost }: { initialPost?: CmsPost }) {
  const router = useRouter();
  const isEdit = Boolean(initialPost);

  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [activeLang, setActiveLang] = useState<"en" | "ne">("en");
  const [categoryId, setCategoryId] = useState(initialPost?.category_id ?? "");
  const [status, setStatus] = useState<CmsPostStatus>(initialPost?.status ?? "draft");
  const [featuredImage, setFeaturedImage] = useState<{ id: string; url: string } | null>(
    initialPost?.featured_image_id && initialPost?.featured_image_url
      ? { id: initialPost.featured_image_id, url: initialPost.featured_image_url }
      : null
  );
  const [gallery, setGallery] = useState<Array<{ media_id: string; file_url?: string; file_name?: string }>>(
    initialPost?.media.map((m) => ({
      media_id: m.media_id,
      file_url: m.file_url,
      file_name: m.file_name,
    })) ?? []
  );

  const initEn = initialPost?.translations.find((t) => t.language_code === "en");
  const initNe = initialPost?.translations.find((t) => t.language_code === "ne");

  const [en, setEn] = useState<LangDraft>(
    initEn
      ? {
          enabled: true,
          title: initEn.title,
          slug: initEn.slug,
          excerpt: initEn.excerpt ?? "",
          content: initEn.content ?? "",
          meta_title: initEn.meta_title ?? "",
          meta_description: initEn.meta_description ?? "",
        }
      : emptyDraft(true)
  );

  const [ne, setNe] = useState<LangDraft>(
    initNe
      ? {
          enabled: true,
          title: initNe.title,
          slug: initNe.slug,
          excerpt: initNe.excerpt ?? "",
          content: initNe.content ?? "",
          meta_title: initNe.meta_title ?? "",
          meta_description: initNe.meta_description ?? "",
        }
      : emptyDraft(!isEdit)
  );

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pickerMode, setPickerMode] = useState<"featured" | "gallery" | "inline" | null>(null);

  useEffect(() => {
    cmsCategoriesService
      .list()
      .then((cats) => {
        setCategories(cats);
        if (!categoryId && cats[0]) setCategoryId(cats[0].id);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const current = activeLang === "en" ? en : ne;
  const setCurrent = (updater: (prev: LangDraft) => LangDraft) => {
    setDirty(true);
    if (activeLang === "en") setEn(updater);
    else setNe(updater);
  };

  function handleMediaPicked(media: CmsMedia) {
    setDirty(true);
    if (pickerMode === "featured") {
      setFeaturedImage({ id: media.id, url: media.file_url });
    } else if (pickerMode === "gallery") {
      setGallery((prev) =>
        prev.some((g) => g.media_id === media.id)
          ? prev
          : [...prev, { media_id: media.id, file_url: media.file_url, file_name: media.file_name }]
      );
    } else if (pickerMode === "inline") {
      const tag =
        media.media_type === "image"
          ? `<img src="${media.file_url}" alt="${media.file_name}" />`
          : `<video controls src="${media.file_url}"></video>`;
      setCurrent((prev) => ({ ...prev, content: `${prev.content}\n${tag}\n` }));
    }
  }

  async function save(targetStatus?: CmsPostStatus) {
    setError(null);
    setSuccess(null);

    if (!categoryId) {
      setError("Please select a category.");
      return;
    }

    const translations = [];
    if (en.enabled && en.title.trim()) {
      translations.push({
        language_code: "en" as const,
        title: en.title.trim(),
        slug: en.slug.trim() || makeSlug(en.title),
        excerpt: en.excerpt.trim() || null,
        content: en.content.trim() || null,
        meta_title: en.meta_title.trim() || null,
        meta_description: en.meta_description.trim() || null,
      });
    }
    if (ne.enabled && ne.title.trim()) {
      translations.push({
        language_code: "ne" as const,
        title: ne.title.trim(),
        slug: ne.slug.trim() || makeSlug(ne.title),
        excerpt: ne.excerpt.trim() || null,
        content: ne.content.trim() || null,
        meta_title: ne.meta_title.trim() || null,
        meta_description: ne.meta_description.trim() || null,
      });
    }

    if (translations.length === 0) {
      setError("Enable and fill at least one language (English or Nepali).");
      return;
    }

    const finalStatus = targetStatus ?? status;

    for (const tr of translations) {
      const label = tr.language_code === "en" ? "English" : "Nepali";
      if (tr.title.length < 5 || tr.title.length > 150) {
        setError(`${label} title must be between 5 and 150 characters.`);
        return;
      }
      if (tr.slug.length < 3 || tr.slug.length > 180) {
        setError(`${label} slug must be between 3 and 180 characters.`);
        return;
      }
      if (tr.excerpt && tr.excerpt.length > 300) {
        setError(`${label} excerpt cannot exceed 300 characters.`);
        return;
      }
      if (tr.content && tr.content.length > 50_000) {
        setError(`${label} article body cannot exceed 50,000 characters.`);
        return;
      }
      if (finalStatus === "published") {
        const plainLen = stripCmsHtml(tr.content).length;
        if (plainLen < 100) {
          setError(
            `${label} article body must have at least 100 characters of text before publishing (currently ${plainLen}).`
          );
          return;
        }
      }
      if (tr.meta_title && tr.meta_title.length > 70) {
        setError(`${label} SEO title cannot exceed 70 characters.`);
        return;
      }
      if (tr.meta_description && tr.meta_description.length > 160) {
        setError(`${label} SEO description cannot exceed 160 characters.`);
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        category_id: categoryId,
        featured_image_id: featuredImage?.id ?? null,
        status: finalStatus,
        translations,
        media: gallery.map((g, idx) => ({ media_id: g.media_id, display_order: idx })),
      };

      if (isEdit && initialPost) {
        await cmsPostsService.update(initialPost.id, payload);
        setStatus(finalStatus);
        setDirty(false);
        setSuccess("Post saved successfully.");
      } else {
        const created = await cmsPostsService.create(payload);
        setDirty(false);
        router.push(`/admin/posts/${created.id}/edit`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save post");
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void save();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <AlertBanner type="error" message={error} />}
      {success && <AlertBanner type="success" message={success} />}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Main Bilingual Editor */}
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:p-5">
            {/* Language Switcher */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div className="inline-flex rounded border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveLang("en")}
                  className={`rounded px-3 py-1.5 ${
                    activeLang === "en" ? "bg-[#0B4EA2] text-white" : "text-[#475569]"
                  }`}
                >
                  English {en.enabled && en.title ? "✓" : ""}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLang("ne")}
                  className={`rounded px-3 py-1.5 ${
                    activeLang === "ne" ? "bg-[#0B4EA2] text-white" : "text-[#475569]"
                  }`}
                >
                  नेपाली (Nepali) {ne.enabled && ne.title ? "✓" : ""}
                </button>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#475569]">
                <input
                  type="checkbox"
                  checked={current.enabled}
                  onChange={(e) =>
                    setCurrent((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                />
                Include {activeLang === "en" ? "English" : "Nepali"} translation
              </label>
            </div>

            {current.enabled ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    Title ({activeLang.toUpperCase()}) *
                  </label>
                  <input
                    type="text"
                    value={current.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCurrent((prev) => ({
                        ...prev,
                        title: val,
                        slug: prev.slug || makeSlug(val),
                      }));
                    }}
                    className="w-full rounded border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0B4EA2] focus:outline-none"
                    placeholder={activeLang === "en" ? "Enter English title" : "नेपाली शीर्षक लेख्नुहोस्"}
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#0F172A]">
                      Slug ({activeLang.toUpperCase()}) *
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrent((prev) => ({ ...prev, slug: makeSlug(prev.title) }))
                      }
                      className="text-[11px] font-medium text-[#0B4EA2] hover:underline"
                    >
                      Auto-generate
                    </button>
                  </div>
                  <input
                    type="text"
                    value={current.slug}
                    onChange={(e) => setCurrent((prev) => ({ ...prev, slug: e.target.value }))}
                    className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 font-mono text-xs text-[#0F172A] focus:border-[#0B4EA2] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    Excerpt ({activeLang.toUpperCase()})
                  </label>
                  <textarea
                    rows={2}
                    value={current.excerpt}
                    onChange={(e) => setCurrent((prev) => ({ ...prev, excerpt: e.target.value }))}
                    className="w-full rounded border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0B4EA2] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    Content ({activeLang.toUpperCase()})
                  </label>
                  <RichTextEditor
                    value={current.content}
                    onChange={(val) => setCurrent((prev) => ({ ...prev, content: val }))}
                    onRequestImage={() => setPickerMode("inline")}
                  />
                </div>

                <div className="grid gap-3 border-t border-[#E2E8F0] pt-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#64748B]">
                      SEO Title ({activeLang.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={current.meta_title}
                      onChange={(e) =>
                        setCurrent((prev) => ({ ...prev, meta_title: e.target.value }))
                      }
                      className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-xs text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#64748B]">
                      SEO Description ({activeLang.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={current.meta_description}
                      onChange={(e) =>
                        setCurrent((prev) => ({ ...prev, meta_description: e.target.value }))
                      }
                      className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-xs text-[#0F172A]"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="py-8 text-center text-xs text-[#64748B]">
                Enable the checkbox above to add a {activeLang === "en" ? "English" : "Nepali"}{" "}
                translation. Existing translations in the other language remain untouched.
              </p>
            )}
          </div>
        </div>

        {/* Sidebar Settings */}
        <div className="space-y-4 lg:col-span-4">
          <div className="space-y-4 rounded border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Publishing
              </h2>
              {dirty && <span className="text-[11px] font-medium text-[#D97706]">Unsaved</span>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setDirty(true);
                  setCategoryId(e.target.value);
                }}
                className="w-full rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-xs text-[#0F172A]"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Status</label>
              <select
                value={status}
                onChange={(e) => {
                  setDirty(true);
                  setStatus(e.target.value as CmsPostStatus);
                }}
                className="w-full rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-xs text-[#0F172A]"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded bg-[#0B4EA2] px-3 py-2 text-xs font-semibold text-white hover:bg-[#083F85] disabled:opacity-60"
              >
                {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Post"}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void save("draft")}
                  className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void save("published")}
                  className="rounded bg-[#059669] px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Publish
                </button>
              </div>
              {isEdit && initialPost && (
                <Link
                  href={`/admin/posts/${initialPost.id}/preview`}
                  className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-center text-xs font-medium text-[#0B4EA2] hover:border-[#0B4EA2]"
                >
                  Preview Article
                </Link>
              )}
            </div>
          </div>

          {/* Featured Image */}
          <div className="space-y-3 rounded border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Featured Image
            </h2>
            {featuredImage ? (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featuredImage.url}
                  alt="Featured"
                  className="aspect-[16/9] w-full rounded border border-[#E2E8F0] object-cover"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPickerMode("featured")}
                    className="flex-1 rounded border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#0F172A]"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDirty(true);
                      setFeaturedImage(null);
                    }}
                    className="rounded border border-[#FECACA] px-2.5 py-1 text-xs font-medium text-[#DC2626]"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPickerMode("featured")}
                className="w-full rounded border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3 py-6 text-xs font-medium text-[#64748B] hover:border-[#0B4EA2] hover:text-[#0B4EA2]"
              >
                Select or Upload Featured Image
              </button>
            )}
          </div>

          {/* Additional Gallery Media */}
          <div className="space-y-3 rounded border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Gallery Media ({gallery.length})
              </h2>
              <button
                type="button"
                onClick={() => setPickerMode("gallery")}
                className="text-xs font-semibold text-[#0B4EA2] hover:underline"
              >
                + Add
              </button>
            </div>
            {gallery.length > 0 && (
              <div className="space-y-1.5">
                {gallery.map((g, idx) => (
                  <div
                    key={g.media_id}
                    className="flex items-center justify-between rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs"
                  >
                    <span className="truncate">{g.file_name || `Media #${idx + 1}`}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setDirty(true);
                        setGallery((prev) => prev.filter((x) => x.media_id !== g.media_id));
                      }}
                      className="ml-2 text-[#DC2626] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={pickerMode !== null}
        mediaTypeFilter={pickerMode === "featured" ? "image" : undefined}
        onClose={() => setPickerMode(null)}
        onSelect={handleMediaPicked}
      />
    </form>
  );
}
