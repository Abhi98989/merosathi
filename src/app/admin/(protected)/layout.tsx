import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/admin/login");
  }

  return (
    <AdminShell
      user={{
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: Array.from(user.permissions),
      }}
    >
      {children}
    </AdminShell>
  );
}
