import { requireAdmin } from "@/lib/auth/admin";
import AdminSidebar from "./admin/admin-sidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="min-h-screen relative" style={{ background: "var(--bg2)", color: "var(--ink)" }}>
      <div className="relative flex min-h-screen">
        <AdminSidebar />
        <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col">
          <main className="flex-1 pt-14 md:pt-0">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
