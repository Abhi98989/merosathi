"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Pencil, UserPlus, X } from "lucide-react";
import { cmsUsersService } from "@/services/cms.service";
import { CmsRole, CmsUser } from "@/services/cms.types";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import {
  AlertBanner,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";

export default function AdminUsersPage() {
  const { user: currentUser } = useAdminAuth();
  const [users, setUsers] = useState<CmsUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingUser, setEditingUser] = useState<CmsUser | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<CmsRole>("editor");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await cmsUsersService.list();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser?.role === "admin") {
      void load();
    } else {
      setLoading(false);
    }
  }, [currentUser?.role, load]);

  if (currentUser?.role !== "admin") {
    return (
      <div>
        <PageHeader title="Users" />
        <AlertBanner type="error" message="Administrator privileges are required to manage users." />
      </div>
    );
  }

  function openCreate() {
    setEditingUser(null);
    setName("");
    setEmail("");
    setRole("editor");
    setPassword("");
    setError(null);
    setSuccess(null);
    setModalMode("create");
  }

  function openEdit(u: CmsUser) {
    setEditingUser(u);
    setName(u.name);
    setEmail(u.email);
    setRole(u.role);
    setPassword("");
    setError(null);
    setSuccess(null);
    setModalMode("edit");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    setSaving(true);
    try {
      if (modalMode === "create") {
        if (!email.trim() || password.length < 8) {
          setError("Valid email and password (min 8 chars) are required.");
          setSaving(false);
          return;
        }
        await cmsUsersService.create({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
        });
        setSuccess("User account created.");
      } else if (editingUser) {
        const payload: { name?: string; role?: CmsRole; password?: string } = {
          name: name.trim(),
          role,
        };
        if (password.trim()) {
          if (password.length < 8) {
            setError("Reset password must be at least 8 characters.");
            setSaving(false);
            return;
          }
          payload.password = password;
        }
        await cmsUsersService.update(editingUser.id, payload);
        setSuccess("User updated.");
      }
      setModalMode(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save user.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(u: CmsUser) {
    setError(null);
    setSuccess(null);
    try {
      await cmsUsersService.toggleStatus(u.id, !u.is_active);
      setSuccess(`User ${u.is_active ? "deactivated" : "activated"}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user status.");
    }
  }

  return (
    <div>
      <PageHeader
        title="Users"
        description="Manage admin and editor accounts. The last active administrator cannot be deactivated or demoted."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded bg-[#0B4EA2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#083F85]"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Create User
          </button>
        }
      />

      <div className="mb-4 space-y-2">
        {error && <AlertBanner type="error" message={error} />}
        {success && <AlertBanner type="success" message={success} />}
      </div>

      {modalMode && (
        <form
          onSubmit={handleSubmit}
          className="mb-5 rounded border border-[#E2E8F0] bg-[#FFFFFF] p-4"
        >
          <div className="mb-3 flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <h2 className="text-sm font-bold text-[#0F172A]">
              {modalMode === "create" ? "Create Staff User" : `Edit User: ${editingUser?.email}`}
            </h2>
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="rounded p-1 text-[#64748B] hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A] outline-none focus:border-[#0B4EA2]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Email *</label>
              <input
                type="email"
                required
                disabled={modalMode === "edit"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A] outline-none focus:border-[#0B4EA2] disabled:bg-[#F8FAFC] disabled:text-[#64748B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as CmsRole)}
                className="w-full rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-sm text-[#0F172A]"
              >
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                {modalMode === "create" ? "Initial Password * (min 8 chars)" : "Reset Password (optional)"}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={modalMode === "edit" ? "Leave blank to keep current" : "Minimum 8 characters"}
                className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A] outline-none focus:border-[#0B4EA2]"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="rounded border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded bg-[#0B4EA2] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#083F85] disabled:opacity-60"
            >
              {saving ? "Saving..." : modalMode === "create" ? "Create User" : "Save Changes"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-xs text-[#64748B]">
          Loading users...
        </div>
      ) : users.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <div className="overflow-x-auto rounded border border-[#E2E8F0] bg-[#FFFFFF]">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-2.5 font-semibold text-[#0F172A]">
                    {u.name}
                    {u.id === currentUser.id && (
                      <span className="ml-1.5 rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0B4EA2]">
                        You
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-[#475569]">{u.email}</td>
                  <td className="px-4 py-2.5 capitalize text-[#0F172A]">{u.role}</td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={u.is_active ? "active" : "inactive"} />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] px-2 py-1 text-[11px] font-medium text-[#475569] hover:border-[#0B4EA2] hover:text-[#0B4EA2]"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleActive(u)}
                        className="rounded border border-[#E2E8F0] px-2 py-1 text-[11px] font-medium text-[#475569] hover:border-[#0F172A] hover:text-[#0F172A]"
                      >
                        {u.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
