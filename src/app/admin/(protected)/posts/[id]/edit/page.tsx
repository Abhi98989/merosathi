"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { cmsPostsService } from "@/services/cms.service";
import { CmsPost } from "@/services/cms.types";
import { AlertBanner, PageHeader } from "@/components/admin/AdminPrimitives";
import { PostEditor } from "@/components/admin/PostEditor";

export default function AdminEditPostPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [post, setPost] = useState<CmsPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    cmsPostsService
      .getById(id)
      .then((data) => {
        if (active) setPost(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load post.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div>
      <PageHeader
        title="Edit Post"
        description="Update English and Nepali translations independently."
        actions={
          <div className="flex items-center gap-2">
            {id && (
              <Link
                href={`/admin/posts/${id}/preview`}
                className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </Link>
            )}
            <Link
              href="/admin/posts"
              className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Posts
            </Link>
          </div>
        }
      />

      {loading ? (
        <div className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-xs text-[#64748B]">
          Loading post...
        </div>
      ) : error || !post ? (
        <AlertBanner type="error" message={error || "Post not found."} />
      ) : (
        <PostEditor initialPost={post} />
      )}
    </div>
  );
}
