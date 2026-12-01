import { requireAdmin } from "@/lib/auth/admin";
import AdminSidebar from "./admin/admin-sidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="min-h-screen relative" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <div className="relative flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 min-w-0 overflow-x-hidden pt-16 md:pt-0">
          {children}
        </main>
      </div>
    </div>
  );
}
