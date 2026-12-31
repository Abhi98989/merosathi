"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import { cmsPostsService } from "@/services/cms.service";
import { CmsLang, CmsPost } from "@/services/cms.types";
import { sanitizeCmsHtml } from "@/lib/sanitize-html";
import { AlertBanner, PageHeader, StatusBadge } from "@/components/admin/AdminPrimitives";

export default function AdminPreviewPostPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [post, setPost] = useState<CmsPost | null>(null);
  const [lang, setLang] = useState<CmsLang>("en");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    cmsPostsService
      .getById(id)
      .then((data) => {
        if (!active) return;
        setPost(data);
        const hasEn = data.translations.some((t) => t.language_code === "en");
        setLang(hasEn ? "en" : "ne");
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load preview.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const translation = post?.translations.find((t) => t.language_code === lang);

  return (
    <div>
      <PageHeader
        title="Post Preview"
        description="Saved editorial preview (visible to authorized staff including drafts)."
        actions={
          <div className="flex items-center gap-2">
            {id && (
              <Link
                href={`/admin/posts/${id}/edit`}
                className="inline-flex items-center gap-1.5 rounded bg-[#0B4EA2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#083F85]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Post
              </Link>
            )}
            <Link
              href="/admin/posts"
              className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
          </div>
        }
      />

      {loading ? (
        <div className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-xs text-[#64748B]">
          Loading preview...
        </div>
      ) : error || !post ? (
        <AlertBanner type="error" message={error || "Post not found."} />
      ) : (
        <div className="mx-auto max-w-3xl rounded border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
              <span className="rounded bg-[#EFF6FF] px-2 py-0.5 font-semibold text-[#0B4EA2]">
                {post.category_name}
              </span>
              <StatusBadge status={post.status} />
              <span>By {post.author_name}</span>
              <span>
                ·{" "}
                {new Date(post.published_at || post.updated_at).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>

            <div className="inline-flex rounded border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
              {(["en", "ne"] as const).map((code) => {
                const exists = post.translations.some((t) => t.language_code === code);
                return (
                  <button
                    key={code}
                    type="button"
                    disabled={!exists}
                    onClick={() => setLang(code)}
                    className={`rounded px-2.5 py-1 text-xs font-semibold ${
                      lang === code
                        ? "bg-[#0B4EA2] text-white"
                        : "text-[#475569] disabled:opacity-40"
                    }`}
                  >
                    {code === "en" ? "English" : "नेपाली"}
                  </button>
                );
              })}
            </div>
          </div>

          {!translation ? (
            <p className="text-sm text-[#64748B]">
              No {lang === "en" ? "English" : "Nepali"} translation saved for this post.
            </p>
          ) : (
            <article className="space-y-5">
              <h1 className="text-2xl font-bold leading-snug text-[#0F172A] sm:text-3xl">
                {translation.title}
              </h1>

              {translation.excerpt && (
                <p className="border-l-2 border-[#0B4EA2] pl-3.5 text-sm leading-relaxed text-[#475569]">
                  {translation.excerpt}
                </p>
              )}

              {post.featured_image_url && (
                <div className="overflow-hidden rounded border border-[#E2E8F0]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.featured_image_url}
                    alt={translation.title}
                    className="max-h-[420px] w-full object-cover"
                  />
                </div>
              )}

              <div
                className="prose prose-sm max-w-none text-[#0F172A] sm:prose-base"
                dangerouslySetInnerHTML={{
                  __html: sanitizeCmsHtml(translation.content) || "<p>No article body yet.</p>",
                }}
              />

              {post.media.length > 0 && (
                <div className="border-t border-[#E2E8F0] pt-5">
                  <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#64748B]">
                    Attached Gallery Media ({post.media.length})
                  </h2>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {post.media.map((m) => (
                      <div
                        key={m.media_id}
                        className="overflow-hidden rounded border border-[#E2E8F0] bg-[#F8FAFC]"
                      >
                        {m.media_type === "video" && m.file_url ? (
                          <video src={m.file_url} controls className="h-32 w-full object-cover" />
                        ) : m.file_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={m.file_url}
                            alt={m.file_name || ""}
                            className="h-32 w-full object-cover"
                          />
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          )}
        </div>
      )}
    </div>
  );
}
