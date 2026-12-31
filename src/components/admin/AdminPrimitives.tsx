"use client";

import { CmsPostStatus } from "@/services/cms.types";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
      <div className="min-w-0">
        <h1 className="text-xl font-bold tracking-tight text-[#0F172A]">{title}</h1>
        {description && <p className="mt-0.5 text-xs text-[#64748B]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatusBadge({ status }: { status: CmsPostStatus | "active" | "inactive" }) {
  const styles: Record<string, string> = {
    published: "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]",
    active: "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]",
    draft: "bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]",
    archived: "bg-[#F1F5F9] text-[#64748B] border-[#CBD5E1]",
    inactive: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
  };

  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold capitalize ${
        styles[status] ?? "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]"
      }`}
    >
      {status}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-6 py-10 text-center">
      <div className="text-sm font-semibold text-[#0F172A]">{title}</div>
      {description && <p className="mt-1 text-xs text-[#64748B]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  loading = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-sm rounded border border-[#E2E8F0] bg-[#FFFFFF] p-5">
        <h2 className="text-base font-bold text-[#0F172A]">{title}</h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="rounded bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminPagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-xs text-[#64748B]">
      <span>
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1 font-medium text-[#0F172A] disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1 font-medium text-[#0F172A] disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export function AlertBanner({
  type,
  message,
}: {
  type: "error" | "success";
  message: string;
}) {
  const cls =
    type === "error"
      ? "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]"
      : "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]";
  return (
    <div role="alert" className={`rounded border px-3.5 py-2.5 text-xs font-medium ${cls}`}>
      {message}
    </div>
  );
}
