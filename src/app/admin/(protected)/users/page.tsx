"use client";

import { FormEvent, useEffect, useState } from "react";

interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  role: { name: string };
  permissionOverrides: Array<{ granted: boolean; permission: { key: string } }>;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleName, setRoleName] = useState<"ADMIN" | "EDITOR">("EDITOR");
  const [canPublish, setCanPublish] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/users");
    const json = await res.json();
    if (json.success) setUsers(json.data);
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, roleName, canPublish }),
    });
    const json = await res.json();
    if (json.success) {
      setName("");
      setEmail("");
      setPassword("");
      setCanPublish(false);
      setMessage("User created.");
      await load();
    } else {
      setMessage(json?.error?.message || "Failed to create user");
    }
  }

  async function toggleActive(id: string, current: boolean) {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !current }),
    });
    await load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Users, Roles & Permissions</h1>
      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5 sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          required
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <input
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <input
          required
          type="password"
          minLength={8}
          placeholder="Password (8+ chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
        />
        <div className="flex items-center gap-2">
          <select
            value={roleName}
            onChange={(e) => setRoleName(e.target.value as "ADMIN" | "EDITOR")}
            className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-2 text-sm"
          >
            <option value="EDITOR">Editor</option>
            <option value="ADMIN">Admin</option>
          </select>
          {roleName === "EDITOR" && (
            <label className="inline-flex items-center gap-1 text-xs">
              <input
                type="checkbox"
                checked={canPublish}
                onChange={(e) => setCanPublish(e.target.checked)}
              />
              Publish
            </label>
          )}
        </div>
        <button
          type="submit"
          className="rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-primary-foreground)]"
        >
          Create User
        </button>
        {message && <p className="text-xs text-[var(--color-primary)] sm:col-span-5">{message}</p>}
      </form>

      <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface)] text-xs uppercase text-[var(--color-text-muted)]">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <div className="font-semibold">{u.name}</div>
                  <div className="text-xs text-[var(--color-text-muted)]">{u.email}</div>
                </td>
                <td className="px-4 py-3 text-xs font-medium">{u.role.name}</td>
                <td className="px-4 py-3 text-xs">
                  {u.isActive ? "Active" : "Disabled"}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleActive(u.id, u.isActive)}
                    className="text-xs font-medium text-[var(--color-primary)] hover:underline"
                  >
                    {u.isActive ? "Disable" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
