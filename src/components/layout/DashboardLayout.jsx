import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/navigation/Sidebar";
import { Topbar } from "@/components/navigation/Topbar";
import { useUiStore } from "@/store/uiStore";
import { cn } from "@/utils/cn";

export function DashboardLayout({ variant = "user" }) {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar variant={variant} />
      <div className={cn("flex min-h-screen flex-col transition-[padding] duration-200 lg:pl-64", collapsed && "lg:pl-20")}>
        <Topbar variant={variant} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
