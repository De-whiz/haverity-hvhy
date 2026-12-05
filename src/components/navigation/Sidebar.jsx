import { useNavigate } from "react-router-dom";
import { ChevronsLeft, ChevronsRight, LogOut, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { DashboardNavLinks } from "./DashboardNavLinks";
import { ROLE_META } from "@/constants/navigation";
import { useAuthStore } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";
import { useUserData } from "@/hooks/useUserData";
import { cn } from "@/utils/cn";

function SidebarBody({ variant, collapsed, unreadCount, onNavigate }) {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const meta = ROLE_META[variant];

  return (
    <>
      <div className={cn("flex h-16 items-center border-b", collapsed ? "justify-center px-2" : "justify-between px-4")}>
        <Logo compact={collapsed} to={meta.base} />
      </div>
      <nav className="scrollbar-thin flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label={`${meta.label} navigation`}>
        <DashboardNavLinks
          items={meta.nav}
          collapsed={collapsed}
          unreadCount={unreadCount}
          onNavigate={onNavigate}
        />
      </nav>
      <div className="border-t p-3">
        {!collapsed && variant !== "admin" && (
          <div className="mb-3 rounded-lg bg-gradient-to-br from-navy to-navy/90 p-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-300" />
              <p className="text-xs font-semibold">Expiry-first monitoring</p>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-white/70">
              Reminders keep your documents valid before penalties apply.
            </p>
          </div>
        )}
        <Button
          variant="ghost"
          className={cn("w-full justify-start text-muted-foreground", collapsed && "justify-center px-2")}
          onClick={() => {
            logout();
            toast.success("You have been logged out.");
            navigate("/login");
          }}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && "Logout"}
        </Button>
      </div>
    </>
  );
}

export function Sidebar({ variant = "user" }) {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const user = useAuthStore((state) => state.user);
  const { unreadCount } = useUserData(user?.id);

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-30 hidden flex-col border-r bg-card transition-[width] duration-200 lg:flex",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <SidebarBody variant={variant} collapsed={collapsed} unreadCount={unreadCount} />
      <button
        type="button"
        onClick={toggleSidebar}
        className="absolute -right-3 top-20 hidden h-6 w-6 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-sm hover:text-navy lg:flex"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronsRight className="h-3.5 w-3.5" /> : <ChevronsLeft className="h-3.5 w-3.5" />}
      </button>
    </aside>
  );
}

export function MobileNav({ variant = "user", open, onOpenChange }) {
  const user = useAuthStore((state) => state.user);
  const { unreadCount } = useUserData(user?.id);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[280px] p-0">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <div className="flex h-full flex-col">
          <SidebarBody
            variant={variant}
            collapsed={false}
            unreadCount={unreadCount}
            onNavigate={() => onOpenChange(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
