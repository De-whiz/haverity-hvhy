import { NavLink } from "react-router-dom";
import { cn } from "@/utils/cn";

export function DashboardNavLinks({ items, collapsed = false, onNavigate, unreadCount = 0 }) {
  return (
    <>
      {items.map((item) => {
        const Icon = item.icon;
        const showBadge = item.badge === "unread" && unreadCount > 0 && !collapsed;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.exact}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-navy",
                isActive && "bg-navy text-white hover:bg-navy hover:text-white shadow-sm",
                collapsed && "justify-center px-2"
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn("h-5 w-5 shrink-0", isActive ? "text-emerald-300" : "text-muted-foreground group-hover:text-navy")}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {showBadge && (
                  <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-semibold text-white">
                    {unreadCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </>
  );
}
