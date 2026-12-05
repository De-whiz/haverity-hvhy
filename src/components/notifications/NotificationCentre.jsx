import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  CalendarClock,
  Car,
  CheckCheck,
  CreditCard,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/common/EmptyState";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useUserData } from "@/hooks/useUserData";
import { notificationService } from "@/services/notificationService";
import { formatRelative } from "@/utils/format";
import { cn } from "@/utils/cn";

const CATEGORY_META = {
  expiry: { label: "Expiry", icon: CalendarClock, className: "bg-warning/15 text-[#8a5a00]" },
  subscription: { label: "Subscription", icon: CreditCard, className: "bg-primary/10 text-primary" },
  vehicle: { label: "Vehicle", icon: Car, className: "bg-primary/10 text-primary" },
  verification: { label: "Verification", icon: ShieldCheck, className: "bg-accent/10 text-accent" },
};

export function NotificationCentre({ userId, settingsPath }) {
  const navigate = useNavigate();
  const { notifications, unreadCount } = useUserData(userId);
  const [tab, setTab] = useState("all");
  const [category, setCategory] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    return notifications.filter((notification) => {
      const matchesTab =
        tab === "all" || (tab === "unread" ? !notification.read : notification.read);
      const matchesCategory = category === "all" || notification.category === category;
      return matchesTab && matchesCategory;
    });
  }, [notifications, tab, category]);

  async function markAllRead() {
    await notificationService.markAllRead(userId);
    toast.success("All notifications marked as read.");
  }

  async function handleOpen(notification) {
    if (!notification.read) await notificationService.markRead(notification.id);
    if (notification.actionUrl) navigate(notification.actionUrl);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await notificationService.remove(deleteTarget.id);
    toast.success("Notification removed.");
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="unread">Unread {unreadCount > 0 && <Badge variant="info" className="ml-1">{unreadCount}</Badge>}</TabsTrigger>
              <TabsTrigger value="read">Read</TabsTrigger>
            </TabsList>
          </Tabs>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-44" aria-label="Filter by category"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              <SelectItem value="expiry">Expiry reminders</SelectItem>
              <SelectItem value="subscription">Subscription</SelectItem>
              <SelectItem value="vehicle">Vehicle updates</SelectItem>
              <SelectItem value="verification">Verification</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {settingsPath && (
            <Button asChild variant="outline" size="sm">
              <Link to={settingsPath}>Preferences</Link>
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={markAllRead} disabled={unreadCount === 0}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={tab === "unread" ? "No unread notifications" : "No notifications here"}
          description="Expiry reminders and account updates will appear here as they happen."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((notification) => {
            const meta = CATEGORY_META[notification.category] || CATEGORY_META.vehicle;
            const Icon = meta.icon;
            return (
              <Card
                key={notification.id}
                className={cn(
                  "flex flex-col gap-3 p-4 transition-colors sm:flex-row sm:items-start",
                  !notification.read && "border-primary/30 bg-primary/[0.03]"
                )}
              >
                <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", meta.className)}>
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={cn("font-semibold text-navy", !notification.read && "text-primary")}>{notification.title}</p>
                    {!notification.read && <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-label="Unread" />}
                    <Badge variant="muted">{meta.label}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{notification.message}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{formatRelative(notification.createdAt)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1 self-start">
                  {notification.actionUrl && (
                    <Button variant="outline" size="sm" onClick={() => handleOpen(notification)}>View</Button>
                  )}
                  {!notification.read && (
                    <Button variant="ghost" size="sm" onClick={() => notificationService.markRead(notification.id)}>
                      Mark read
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete notification"
                    onClick={() => setDeleteTarget(notification)}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
        title="Delete notification?"
        description="This notification will be removed from your inbox. This action cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
