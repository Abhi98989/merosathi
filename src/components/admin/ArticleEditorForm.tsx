"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArticleStatus, Language } from "@prisma/client";

interface TranslationDraft {
  enabled: boolean;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
}

interface YoutubeDraft {
  urlOrId: string;
  titleNe: string;
  titleEn: string;
}

export interface ArticleEditorProps {
  mode: "create" | "edit";
  articleId?: string;
  canPublish: boolean;
  canFeature: boolean;
  categories: Array<{ id: string; nameEn: string; nameNe: string }>;
  authors: Array<{ id: string; nameEn: string; nameNe: string }>;
  tags: Array<{ id: string; nameEn: string; nameNe: string }>;
  media: Array<{ id: string; url: string; originalName: string }>;
  initialData?: {
    status: ArticleStatus;
    isFeatured: boolean;
    featuredOrder: number;
    categoryId: string;
    authorId: string;
    featuredImageId: string | null;
    tagIds: string[];
    youtubeEmbeds: YoutubeDraft[];
    ne?: Omit<TranslationDraft, "enabled">;
    en?: Omit<TranslationDraft, "enabled">;
  };
}

function makeSlug(text: string): string {
  return text
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const emptyTranslation = (): TranslationDraft => ({
  enabled: false,
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  seoTitle: "",
  seoDescription: "",
  canonicalUrl: "",
});

export function ArticleEditorForm(props: ArticleEditorProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"NE" | "EN">("NE");
  const [status, setStatus] = useState<ArticleStatus>(
    props.initialData?.status ?? ArticleStatus.DRAFT
  );
  const [isFeatured, setIsFeatured] = useState(props.initialData?.isFeatured ?? false);
  const [featuredOrder, setFeaturedOrder] = useState(props.initialData?.featuredOrder ?? 0);
  const [categoryId, setCategoryId] = useState(
    props.initialData?.categoryId ?? props.categories[0]?.id ?? ""
  );
  const [authorId, setAuthorId] = useState(
    props.initialData?.authorId ?? props.authors[0]?.id ?? ""
  );
  const [featuredImageId, setFeaturedImageId] = useState(
    props.initialData?.featuredImageId ?? ""
  );
  const [tagIds, setTagIds] = useState<string[]>(props.initialData?.tagIds ?? []);
  const [youtubeEmbeds, setYoutubeEmbeds] = useState<YoutubeDraft[]>(
    props.initialData?.youtubeEmbeds ?? []
  );

  const [ne, setNe] = useState<TranslationDraft>(
    props.initialData?.ne
      ? { enabled: true, ...props.initialData.ne }
      : { ...emptyTranslation(), enabled: true }
  );
  const [en, setEn] = useState<TranslationDraft>(
    props.initialData?.en
      ? { enabled: true, ...props.initialData.en }
      : { ...emptyTranslation(), enabled: false }
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const current = activeTab === "NE" ? ne : en;
  const setCurrent = activeTab === "NE" ? setNe : setEn;

  function toggleTag(id: string) {
    setTagIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const translations = [];
    if (ne.enabled && ne.title.trim()) {
      translations.push({
        language: Language.NE,
        title: ne.title,
        slug: ne.slug || makeSlug(ne.title),
        excerpt: ne.excerpt,
        content: ne.content,
        seoTitle: ne.seoTitle || null,
        seoDescription: ne.seoDescription || null,
        canonicalUrl: ne.canonicalUrl || null,
      });
    }
    if (en.enabled && en.title.trim()) {
      translations.push({
        language: Language.EN,
        title: en.title,
        slug: en.slug || makeSlug(en.title),
        excerpt: en.excerpt,
        content: en.content,
        seoTitle: en.seoTitle || null,
        seoDescription: en.seoDescription || null,
        canonicalUrl: en.canonicalUrl || null,
      });
    }

    if (translations.length === 0) {
      setError("Please enable and complete at least one language version (Nepali or English).");
      return;
    }

    setSaving(true);
    try {
      const endpoint =
        props.mode === "create"
          ? "/api/admin/articles"
          : `/api/admin/articles/${props.articleId}`;
      const method = props.mode === "create" ? "POST" : "PUT";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          isFeatured,
          featuredOrder,
          categoryId,
          authorId,
          featuredImageId: featuredImageId || null,
          tagIds,
          youtubeEmbeds: youtubeEmbeds.filter((y) => y.urlOrId.trim().length > 0),
          translations,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json?.error?.message || "Failed to save article");
        return;
      }

      router.push("/admin/articles");
      router.refresh();
    } catch {
      setError("Network error while saving article");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-subtle)] px-4 py-3 text-sm text-[var(--color-danger)]"
        >
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Bilingual Content Editor */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("NE")}
                  className={`rounded-[var(--radius-sm)] px-3 py-1.5 text-sm font-semibold ${
                    activeTab === "NE"
                      ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
                      : "bg-[var(--color-surface)] text-[var(--color-text-secondary)]"
                  }`}
                >
                  नेपाली (Nepali) {ne.enabled ? "✓" : ""}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("EN")}
                  className={`rounded-[var(--radius-sm)] px-3 py-1.5 text-sm font-semibold ${
                    activeTab === "EN"
                      ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
                      : "bg-[var(--color-surface)] text-[var(--color-text-secondary)]"
                  }`}
                >
                  English {en.enabled ? "✓" : ""}
                </button>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={current.enabled}
                  onChange={(e) =>
                    setCurrent((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                />
                Enable {activeTab === "NE" ? "Nepali" : "English"} version
              </label>
            </div>

            {current.enabled ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                    Title ({activeTab})
                  </label>
                  <input
                    type="text"
                    required
                    value={current.title}
                    onChange={(e) =>
                      setCurrent((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                      URL Slug ({activeTab})
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrent((prev) => ({ ...prev, slug: makeSlug(prev.title) }))
                      }
                      className="text-xs font-medium text-[var(--color-primary)] hover:underline"
                    >
                      Generate from title
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={current.slug}
                    onChange={(e) =>
                      setCurrent((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                    Excerpt / Summary ({activeTab})
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={current.excerpt}
                    onChange={(e) =>
                      setCurrent((prev) => ({ ...prev, excerpt: e.target.value }))
                    }
                    className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                    Article Content (HTML — automatically sanitized on save)
                  </label>
                  <textarea
                    rows={12}
                    required
                    value={current.content}
                    onChange={(e) =>
                      setCurrent((prev) => ({ ...prev, content: e.target.value }))
                    }
                    placeholder="<p>Write your editorial content here...</p>"
                    className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-xs"
                  />
                </div>

                <div className="grid gap-3 border-t border-[var(--color-border)] pt-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
                      SEO Title (optional)
                    </label>
                    <input
                      type="text"
                      value={current.seoTitle}
                      onChange={(e) =>
                        setCurrent((prev) => ({ ...prev, seoTitle: e.target.value }))
                      }
                      className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
                      Canonical URL (optional)
                    </label>
                    <input
                      type="url"
                      value={current.canonicalUrl}
                      onChange={(e) =>
                        setCurrent((prev) => ({ ...prev, canonicalUrl: e.target.value }))
                      }
                      className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
                      SEO Meta Description (optional)
                    </label>
                    <textarea
                      rows={2}
                      value={current.seoDescription}
                      onChange={(e) =>
                        setCurrent((prev) => ({ ...prev, seoDescription: e.target.value }))
                      }
                      className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
                Enable the {activeTab === "NE" ? "Nepali" : "English"} tab above to author manual
                content for this language.
              </p>
            )}
          </div>

          {/* YouTube Embeds */}
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">YouTube Video Embeds</h2>
              <button
                type="button"
                onClick={() =>
                  setYoutubeEmbeds((prev) => [...prev, { urlOrId: "", titleNe: "", titleEn: "" }])
                }
                className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
              >
                + Add YouTube Video
              </button>
            </div>
            {youtubeEmbeds.length === 0 ? (
              <p className="text-xs text-[var(--color-text-muted)]">
                No YouTube videos attached. Add standard YouTube URLs or 11-character video IDs.
              </p>
            ) : (
              <div className="space-y-3">
                {youtubeEmbeds.map((item, idx) => (
                  <div
                    key={idx}
                    className="grid gap-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] p-3 sm:grid-cols-3"
                  >
                    <input
                      type="text"
                      placeholder="https://youtube.com/watch?v=..."
                      value={item.urlOrId}
                      onChange={(e) =>
                        setYoutubeEmbeds((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, urlOrId: e.target.value } : x))
                        )
                      }
                      className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Nepali caption"
                      value={item.titleNe}
                      onChange={(e) =>
                        setYoutubeEmbeds((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, titleNe: e.target.value } : x))
                        )
                      }
                      className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1.5 text-xs"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="English caption"
                        value={item.titleEn}
                        onChange={(e) =>
                          setYoutubeEmbeds((prev) =>
                            prev.map((x, i) => (i === idx ? { ...x, titleEn: e.target.value } : x))
                          )
                        }
                        className="flex-1 rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setYoutubeEmbeds((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="px-2 text-xs text-[var(--color-danger)] hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="space-y-5">
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5 space-y-4">
            <h2 className="text-sm font-semibold">Publishing & Metadata</h2>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              >
                <option value={ArticleStatus.DRAFT}>Draft</option>
                <option value={ArticleStatus.REVIEW}>Submit for Review</option>
                {props.canPublish && <option value={ArticleStatus.PUBLISHED}>Published</option>}
                {props.canPublish && <option value={ArticleStatus.ARCHIVED}>Archived</option>}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
                Category
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              >
                {props.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn} ({c.nameNe})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
                Author
              </label>
              <select
                required
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              >
                {props.authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
                Featured Image
              </label>
              <select
                value={featuredImageId}
                onChange={(e) => setFeaturedImageId(e.target.value)}
                className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
              >
                <option value="">None</option>
                {props.media.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.originalName}
                  </option>
                ))}
              </select>
            </div>

            {props.canFeature && (
              <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-3">
                <label className="inline-flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  Featured Article
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={featuredOrder}
                  onChange={(e) => setFeaturedOrder(Number(e.target.value))}
                  aria-label="Featured order"
                  className="w-16 rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1 text-xs"
                />
              </div>
            )}

            {props.tags.length > 0 && (
              <div className="border-t border-[var(--color-border)] pt-3">
                <div className="mb-2 text-xs font-medium text-[var(--color-text-muted)]">Tags</div>
                <div className="flex flex-wrap gap-1.5">
                  {props.tags.map((t) => {
                    const selected = tagIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTag(t.id)}
                        className={`rounded px-2 py-1 text-xs border ${
                          selected
                            ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-semibold"
                            : "border-[var(--color-border)] text-[var(--color-text-secondary)]"
                        }`}
                      >
                        {t.nameEn}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : props.mode === "create"
                  ? "Create Article"
                  : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
