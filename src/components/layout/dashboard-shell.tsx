import { Sidebar } from "@/components/layout/sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="lg:pl-64">
        <main className="mx-auto min-h-screen max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:pb-8 lg:pt-6">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
