"use client";

import { useRef, useState } from "react";
import { sanitizeCmsHtml } from "@/lib/sanitize-html";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  Image as ImageIcon,
  Eye,
  Code,
} from "lucide-react";

export function RichTextEditor({
  value,
  onChange,
  onRequestImage,
  placeholder = "Write article content...",
}: {
  value: string;
  onChange: (next: string) => void;
  onRequestImage?: () => void;
  placeholder?: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [preview, setPreview] = useState(false);

  function wrapSelection(before: string, after: string, fallbackText = "text") {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallbackText;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function insertLink() {
    const raw = window.prompt("Enter URL (https:// or http://):");
    if (!raw) return;
    const trimmed = raw.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      window.alert("Only http:// and https:// URLs are allowed.");
      return;
    }
    const safeUrl = trimmed.replace(/"/g, "&quot;");
    wrapSelection(
      `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">`,
      "</a>",
      "link text"
    );
  }

  const tools = [
    { label: "H2", icon: Heading2, action: () => wrapSelection("<h2>", "</h2>", "Heading") },
    { label: "H3", icon: Heading3, action: () => wrapSelection("<h3>", "</h3>", "Subheading") },
    { label: "Bold", icon: Bold, action: () => wrapSelection("<strong>", "</strong>", "bold") },
    { label: "Italic", icon: Italic, action: () => wrapSelection("<em>", "</em>", "italic") },
    { label: "List", icon: List, action: () => wrapSelection("<ul>\n  <li>", "</li>\n</ul>", "Item") },
    {
      label: "Ordered",
      icon: ListOrdered,
      action: () => wrapSelection("<ol>\n  <li>", "</li>\n</ol>", "Step 1"),
    },
    {
      label: "Quote",
      icon: Quote,
      action: () => wrapSelection("<blockquote>", "</blockquote>", "Quote"),
    },
    { label: "Link", icon: Link2, action: insertLink },
  ];

  return (
    <div className="overflow-hidden rounded border border-[#E2E8F0] bg-[#FFFFFF]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5">
        <div className="flex flex-wrap items-center gap-1">
          {tools.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.label}
                type="button"
                title={t.label}
                onClick={t.action}
                disabled={preview}
                className="inline-flex h-7 w-7 items-center justify-center rounded text-[#475569] hover:bg-[#E2E8F0]/70 hover:text-[#0F172A] disabled:opacity-40"
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
          {onRequestImage && (
            <button
              type="button"
              title="Insert Image"
              onClick={onRequestImage}
              disabled={preview}
              className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-[#475569] hover:bg-[#E2E8F0]/70 hover:text-[#0F172A] disabled:opacity-40"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Image</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setPreview((v) => !v)}
          className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-1 text-[11px] font-medium text-[#475569] hover:border-[#0B4EA2] hover:text-[#0B4EA2]"
        >
          {preview ? <Code className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          <span>{preview ? "Edit" : "Preview"}</span>
        </button>
      </div>

      {preview ? (
        <div
          className="article-prose min-h-64 p-4 text-sm"
          dangerouslySetInnerHTML={{
            __html: sanitizeCmsHtml(value) || "<p><em>No content yet.</em></p>",
          }}
        />
      ) : (
        <textarea
          ref={textareaRef}
          rows={13}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full resize-y border-0 bg-[#FFFFFF] p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] outline-none"
        />
      )}
    </div>
  );
}
