import { useMemo, useState } from "react";
import { Ban, CheckCircle2, Eye, MoreHorizontal, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { InfoRow } from "@/components/common/InfoRow";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useDataStore } from "@/store/dataStore";
import { useAuthStore } from "@/store/authStore";
import { adminService } from "@/services/adminService";
import { getPlan } from "@/constants/plans";
import { formatDate, titleCase } from "@/utils/format";

export default function AdminUsersPage() {
  const users = useDataStore((state) => state.users);
  const vehicles = useDataStore((state) => state.vehicles);
  const documents = useDataStore((state) => state.documents);
  const subscriptions = useDataStore((state) => state.subscriptions);
  const currentUser = useAuthStore((state) => state.user);

  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const subscriptionByUser = useMemo(() => {
    const map = {};
    subscriptions.forEach((subscription) => {
      const current = map[subscription.userId];
      if (!current || new Date(subscription.startedAt || subscription.createdAt) > new Date(current.startedAt || current.createdAt)) {
        map[subscription.userId] = subscription;
      }
    });
    return map;
  }, [subscriptions]);

  const filtered = users.filter((user) => {
    const haystack = `${user.fullName} ${user.companyName || ""} ${user.email}`.toLowerCase();
    if (query && !haystack.includes(query.toLowerCase())) return false;
    if (type !== "all" && user.accountType !== type) return false;
    if (status !== "all" && user.status !== status) return false;
    return true;
  });

  const confirmAction = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      await adminService.setUserStatus(confirm.user.id, confirm.nextStatus);
      toast.success(
        confirm.nextStatus === "suspended"
          ? `${confirm.user.companyName || confirm.user.fullName} suspended`
          : `${confirm.user.companyName || confirm.user.fullName} reactivated`
      );
      setConfirm(null);
      setSelected(null);
    } catch {
      toast.error("Could not update the account. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User accounts"
        description="Review individual and corporate accounts, access and suspension status."
      />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, company or email" className="pl-9" />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="w-[160px]"><SelectValue placeholder="Account type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All account types</SelectItem>
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="corporate">Corporate</SelectItem>
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-[150px]"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <Users className="h-4 w-4" /> {filtered.length} accounts
              </span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Vehicles</TableHead>
                  <TableHead>Subscription</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((user) => {
                  const userVehicles = vehicles.filter((vehicle) => vehicle.ownerId === user.id);
                  const subscription = subscriptionByUser[user.id];
                  const plan = subscription ? getPlan(subscription.planId) : null;
                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <p className="font-medium text-navy">{user.companyName || user.fullName}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </TableCell>
                      <TableCell className="capitalize text-muted-foreground">{user.accountType}</TableCell>
                      <TableCell>{userVehicles.length}</TableCell>
                      <TableCell>
                        <p className="text-sm text-navy">{plan?.name || "No plan"}</p>
                        {subscription && <StatusBadge status={subscription.status} className="mt-1" />}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
                      <TableCell><StatusBadge status={user.status} /></TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label={`Actions for ${user.fullName}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuLabel>Manage account</DropdownMenuLabel>
                            <DropdownMenuItem onSelect={() => setSelected(user)}>
                              <Eye className="h-4 w-4" /> View details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {user.status === "active" ? (
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                disabled={user.id === currentUser?.id || user.role === "admin"}
                                onSelect={() => setConfirm({ user, nextStatus: "suspended" })}
                              >
                                <Ban className="h-4 w-4" /> Suspend account
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onSelect={() => setConfirm({ user, nextStatus: "active" })}>
                                <CheckCircle2 className="h-4 w-4" /> Reactivate account
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                      No accounts match your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selected?.companyName || selected?.fullName}</DialogTitle>
            <DialogDescription>{selected?.email}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="divide-y">
                <InfoRow label="Account type" value={titleCase(selected.accountType)} />
                <InfoRow label="Role" value={titleCase(selected.role)} />
                <InfoRow label="Phone" value={selected.phone} />
                <InfoRow label="Joined" value={formatDate(selected.createdAt)} />
                <InfoRow label="Status"><StatusBadge status={selected.status} /></InfoRow>
                {selected.companyName && <InfoRow label="Company" value={selected.companyName} />}
                {selected.companyAddress && <InfoRow label="Address" value={selected.companyAddress} />}
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg border bg-muted/30 p-3 text-center">
                  <p className="text-lg font-semibold text-navy">{vehicles.filter((vehicle) => vehicle.ownerId === selected.id).length}</p>
                  <p className="text-xs text-muted-foreground">Vehicles</p>
                </div>
                <div className="rounded-lg border bg-muted/30 p-3 text-center">
                  <p className="text-lg font-semibold text-navy">{documents.filter((document) => document.ownerId === selected.id).length}</p>
                  <p className="text-xs text-muted-foreground">Documents</p>
                </div>
                <div className="rounded-lg border bg-muted/30 p-3 text-center">
                  <p className="text-sm font-semibold capitalize text-navy">{subscriptionByUser[selected.id]?.status || "None"}</p>
                  <p className="text-xs text-muted-foreground">Subscription</p>
                </div>
              </div>
              {selected.status === "active" && selected.role !== "admin" && selected.id !== currentUser?.id && (
                <Button variant="destructive" className="w-full" onClick={() => setConfirm({ user: selected, nextStatus: "suspended" })}>
                  <Ban className="h-4 w-4" /> Suspend this account
                </Button>
              )}
              {selected.status === "suspended" && (
                <Button variant="accent" className="w-full" onClick={() => setConfirm({ user: selected, nextStatus: "active" })}>
                  <CheckCircle2 className="h-4 w-4" /> Reactivate this account
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={confirm?.nextStatus === "suspended" ? "Suspend account?" : "Reactivate account?"}
        description={
          confirm?.nextStatus === "suspended"
            ? `${confirm?.user.companyName || confirm?.user.fullName} will lose access to their dashboard until reactivated.`
            : `${confirm?.user.companyName || confirm?.user.fullName} will regain access to their dashboard.`
        }
        confirmLabel={busy ? "Updating…" : confirm?.nextStatus === "suspended" ? "Suspend" : "Reactivate"}
        destructive={confirm?.nextStatus === "suspended"}
        onConfirm={confirmAction}
      />
    </div>
  );
}
