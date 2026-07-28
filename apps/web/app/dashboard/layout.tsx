import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { DashboardHeader } from "../../components/dashboard/header";
import { Sidebar } from "../../components/dashboard/sidebar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f7f8fa] md:flex">
      <Sidebar />
      <main className="min-w-0 flex-1 p-5 md:p-8 lg:p-10">
        <DashboardHeader />
        {children}
      </main>
      <Toaster position="bottom-right" richColors />
    </div>
  );
}
