"use client";

import { FormEvent, useState } from "react";
import { LogOut, Save, ShieldCheck } from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import { cmsAuthService, cmsProfileService } from "@/services/cms.service";
import { AlertBanner, PageHeader } from "@/components/admin/AdminPrimitives";

export default function AdminProfilePage() {
  const { user, refreshUser, logout } = useAdminAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [savingName, setSavingName] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "error" | "success"; text: string } | null>(
    null
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  async function handleUpdateName(e: FormEvent) {
    e.preventDefault();
    setProfileMsg(null);
    if (name.trim().length < 2) {
      setProfileMsg({ type: "error", text: "Name must be at least 2 characters." });
      return;
    }
    setSavingName(true);
    try {
      await cmsProfileService.updateName(name.trim());
      await refreshUser();
      setProfileMsg({ type: "success", text: "Profile name updated." });
    } catch (err) {
      setProfileMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update name.",
      });
    } finally {
      setSavingName(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setPwdMsg(null);
    if (!currentPassword || newPassword.length < 8) {
      setPwdMsg({ type: "error", text: "New password must be at least 8 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdMsg({ type: "error", text: "New password and confirmation do not match." });
      return;
    }
    setSavingPwd(true);
    try {
      await cmsAuthService.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwdMsg({ type: "success", text: "Password changed successfully." });
    } catch (err) {
      setPwdMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to change password.",
      });
    } finally {
      setSavingPwd(false);
    }
  }

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Profile"
        description="Manage your account details and password. Roles can only be changed by an administrator."
        actions={
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#475569] hover:border-[#DC2626] hover:text-[#DC2626]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <form
          onSubmit={handleUpdateName}
          className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-4"
        >
          <h2 className="mb-3 border-b border-[#E2E8F0] pb-2 text-sm font-bold text-[#0F172A]">
            Account Details
          </h2>
          {profileMsg && (
            <div className="mb-3">
              <AlertBanner type={profileMsg.type} message={profileMsg.text} />
            </div>
          )}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Email</label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-sm text-[#64748B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Assigned Role</label>
              <div className="inline-flex items-center gap-1.5 rounded border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold capitalize text-[#0B4EA2]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {user.role}
              </div>
            </div>
          </div>
          <div className="mt-4">
            <button
              type="submit"
              disabled={savingName}
              className="inline-flex items-center gap-1.5 rounded bg-[#0B4EA2] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#083F85] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {savingName ? "Saving..." : "Update Name"}
            </button>
          </div>
        </form>

        <form
          onSubmit={handleChangePassword}
          className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-4"
        >
          <h2 className="mb-3 border-b border-[#E2E8F0] pb-2 text-sm font-bold text-[#0F172A]">
            Change Password
          </h2>
          {pwdMsg && (
            <div className="mb-3">
              <AlertBanner type={pwdMsg.type} message={pwdMsg.text} />
            </div>
          )}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                New Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
              />
            </div>
          </div>
          <div className="mt-4">
            <button
              type="submit"
              disabled={savingPwd}
              className="inline-flex items-center gap-1.5 rounded bg-[#0B4EA2] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#083F85] disabled:opacity-60"
            >
              {savingPwd ? "Updating..." : "Change Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
