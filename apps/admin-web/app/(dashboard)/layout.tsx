import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardTopbar } from "@/components/dashboard/topbar";
import { getCurrentAdminProfile } from "@/lib/admin-data";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const profile = await getCurrentAdminProfile();

  if (!profile) {
    redirect("/login");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-6 px-4 py-4 xl:flex-row">
      <DashboardSidebar />
      <div className="flex-1 space-y-6">
        <DashboardTopbar />
        <div className="space-y-6">{children}</div>
      </div>
    </main>
  );
}
