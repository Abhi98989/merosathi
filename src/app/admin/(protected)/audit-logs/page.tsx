import { listAuditLogs } from "@/modules/audit-logs/service";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const { items, total } = await listAuditLogs({ page: 1, limit: 50 });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Audit History ({total})</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Server-recorded administrative actions for accountability and security review.
        </p>
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface)] text-xs uppercase text-[var(--color-text-muted)]">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[var(--color-text-muted)]">
                  No audit events recorded yet.
                </td>
              </tr>
            ) : (
              items.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-2.5 text-xs text-[var(--color-text-muted)]">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs font-semibold">{log.action}</td>
                  <td className="px-4 py-2.5 text-xs">
                    {log.entityType} {log.entityId ? `(${log.entityId.slice(0, 8)}...)` : ""}
                  </td>
                  <td className="px-4 py-2.5 text-xs">{log.user?.email || "System"}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-[var(--color-text-muted)]">
                    {log.ipAddress || "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
