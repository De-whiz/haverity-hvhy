import { useState } from "react";
import { Bell, Plus, Search, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useDataStore } from "@/store/dataStore";
import { notificationService } from "@/services/notificationService";
import { formatDateTime, formatRelative, titleCase } from "@/utils/format";

const CATEGORIES = ["expiry", "verification", "subscription", "vehicle", "system"];

export default function AdminNotificationsPage() {
  const notifications = useDataStore((state) => state.notifications);
  const users = useDataStore((state) => state.users);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [readStatus, setReadStatus] = useState("all");
  const [composeOpen, setComposeOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ userId: "", category: "system", title: "", message: "" });

  const userMap = Object.fromEntries(users.map((user) => [user.id, user]));
  const sorted = [...notifications].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const filtered = sorted.filter((notification) => {
    const user = userMap[notification.userId];
    const haystack = `${notification.title} ${notification.message} ${user?.companyName || ""} ${user?.fullName || ""} ${user?.email || ""}`.toLowerCase();
    if (query && !haystack.includes(query.toLowerCase())) return false;
    if (category !== "all" && notification.category !== category) return false;
    if (readStatus === "read" && !notification.read) return false;
    if (readStatus === "unread" && notification.read) return false;
    return true;
  });

  const sendNotification = async () => {
    if (!form.userId || !form.title.trim() || !form.message.trim()) {
      toast.error("Choose a recipient and complete the title and message.");
      return;
    }
    setSending(true);
    try {
      await notificationService.create({
        userId: form.userId,
        title: form.title.trim(),
        message: form.message.trim(),
        category: form.category,
      });
      toast.success("Notification sent");
      setForm({ userId: "", category: "system", title: "", message: "" });
      setComposeOpen(false);
    } catch {
      toast.error("Could not send the notification.");
    } finally {
      setSending(false);
    }
  };

  const removeNotification = async () => {
    if (!confirmDelete) return;
    await notificationService.remove(confirmDelete.id);
    toast.success("Notification deleted");
    setConfirmDelete(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Review platform notifications and send messages to account owners."
        actions={
          <Button variant="accent" onClick={() => setComposeOpen(true)}>
            <Plus className="h-4 w-4" /> New notification
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total notifications" value={notifications.length} icon={Bell} hint="All accounts" />
        <StatCard label="Unread" value={notifications.filter((notification) => !notification.read).length} icon={Bell} tone="warning" hint="Awaiting attention" />
        <StatCard label="Expiry alerts" value={notifications.filter((notification) => notification.category === "expiry").length} icon={Bell} tone="danger" hint="Document reminders" />
        <StatCard label="Verification" value={notifications.filter((notification) => notification.category === "verification").length} icon={Bell} hint="Review updates" />
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative w-full xl:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search notification or recipient" className="pl-9" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-[160px]"><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {CATEGORIES.map((item) => <SelectItem key={item} value={item}>{titleCase(item)}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={readStatus} onValueChange={setReadStatus}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="Read status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="unread">Unread</SelectItem>
                  <SelectItem value="read">Read</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Notification</TableHead>
                  <TableHead>Recipient</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Sent</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((notification) => {
                  const user = userMap[notification.userId];
                  return (
                    <TableRow key={notification.id}>
                      <TableCell className="max-w-sm">
                        <p className="font-medium text-navy">{notification.title}</p>
                        <p className="truncate text-xs text-muted-foreground">{notification.message}</p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm text-navy">{user?.companyName || user?.fullName || "Unknown"}</p>
                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                      </TableCell>
                      <TableCell className="capitalize text-muted-foreground">{notification.category}</TableCell>
                      <TableCell><StatusBadge status={notification.read ? "read" : "unread"} /></TableCell>
                      <TableCell>
                        <p className="text-sm text-muted-foreground">{formatRelative(notification.createdAt)}</p>
                        <p className="text-[11px] text-muted-foreground">{formatDateTime(notification.createdAt)}</p>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" aria-label="Delete notification" onClick={() => setConfirmDelete(notification)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                      No notifications match your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Send notification</DialogTitle>
            <DialogDescription>Deliver an in-app message to an account owner.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Recipient</Label>
              <Select value={form.userId} onValueChange={(value) => setForm((current) => ({ ...current, userId: value }))}>
                <SelectTrigger><SelectValue placeholder="Select an account" /></SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>{user.companyName || user.fullName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(value) => setForm((current) => ({ ...current, category: value }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((item) => <SelectItem key={item} value={item}>{titleCase(item)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notification-title">Title</Label>
              <Input id="notification-title" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="e.g. Scheduled maintenance" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notification-message">Message</Label>
              <Textarea id="notification-message" rows={4} value={form.message} onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))} placeholder="Write the message to send" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setComposeOpen(false)}>Cancel</Button>
            <Button variant="accent" onClick={sendNotification} disabled={sending}>
              <Send className="h-4 w-4" /> {sending ? "Sending…" : "Send notification"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onOpenChange={(open) => !open && setConfirmDelete(null)}
        title="Delete notification?"
        description="This message will be removed for the recipient. This cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={removeNotification}
      />
    </div>
  );
}
