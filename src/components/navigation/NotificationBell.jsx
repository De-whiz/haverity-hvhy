import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useAuthStore } from "@/store/authStore";
import { useUserData } from "@/hooks/useUserData";
import { useDataStore } from "@/store/dataStore";
import { formatRelative } from "@/utils/format";
import { ROLE_META } from "@/constants/navigation";
import { cn } from "@/utils/cn";

export function NotificationBell({ variant = "user" }) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { notifications, unreadCount } = useUserData(user?.id);
  const markAll = useDataStore((state) => state.markAllNotificationsRead);
  const markRead = useDataStore((state) => state.markNotificationRead);
  const base = ROLE_META[variant].base;

  const recent = notifications.slice(0, 6);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[340px] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-navy">Notifications</p>
            <p className="text-xs text-muted-foreground">{unreadCount} unread</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1 text-xs"
            onClick={() => markAll(user.id)}
            disabled={unreadCount === 0}
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all
          </Button>
        </div>
        <ScrollArea className="max-h-[320px]">
          {recent.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">You are all caught up.</p>
          ) : (
            <ul className="divide-y">
              {recent.map((notification) => (
                <li key={notification.id}>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-muted/60",
                      !notification.read && "bg-primary/[0.03]"
                    )}
                    onClick={() => {
                      markRead(notification.id);
                      if (notification.actionUrl) navigate(notification.actionUrl);
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className={cn("text-sm", notification.read ? "font-medium text-navy" : "font-semibold text-navy")}>
                        {notification.title}
                      </p>
                      {!notification.read && <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />}
                    </div>
                    <p className="line-clamp-2 text-xs text-muted-foreground">{notification.message}</p>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={notification.category} label={notification.category} dot={false} />
                      <span className="text-[11px] text-muted-foreground">{formatRelative(notification.createdAt)}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>
        <div className="border-t p-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-xs"
            onClick={() => navigate(`${base}/notifications`)}
          >
            View all notifications
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
