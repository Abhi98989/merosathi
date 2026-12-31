"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminPrimitives";
import { PostEditor } from "@/components/admin/PostEditor";

export default function AdminCreatePostPage() {
  return (
    <div>
      <PageHeader
        title="Create Post"
        description="Write English, Nepali, or bilingual content and manage SEO metadata."
        actions={
          <Link
            href="/admin/posts"
            className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Posts
          </Link>
        }
      />
      <PostEditor />
    </div>
  );
}
