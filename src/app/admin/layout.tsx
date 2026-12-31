import type { Metadata } from "next";
import { AdminAuthProvider } from "@/components/admin/AdminAuthContext";

export const metadata: Metadata = {
  title: "Admin CMS | Mero Digital Sathi",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <AdminAuthProvider>{children}</AdminAuthProvider>;
}
