import { useMemo, useState } from "react";
import { Ban, Building2, Car, CheckCircle2, Eye, MoreHorizontal, Search, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { InfoRow } from "@/components/common/InfoRow";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useDataStore } from "@/store/dataStore";
import { adminService } from "@/services/adminService";
import { getPlan } from "@/constants/plans";
import { formatDate } from "@/utils/format";

export default function AdminCorporateAccountsPage() {
  const users = useDataStore((state) => state.users);
  const vehicles = useDataStore((state) => state.vehicles);
  const employees = useDataStore((state) => state.employees);
  const subscriptions = useDataStore((state) => state.subscriptions);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const corporates = users.filter((user) => user.accountType === "corporate");

  const subscriptionByUser = useMemo(() => {
    const map = {};
    subscriptions.forEach((subscription) => {
      if (!map[subscription.userId]) map[subscription.userId] = subscription;
    });
    return map;
  }, [subscriptions]);

  const filtered = corporates.filter((user) => {
    const haystack = `${user.companyName} ${user.fullName} ${user.email} ${user.businessEmail || ""}`.toLowerCase();
    if (query && !haystack.includes(query.toLowerCase())) return false;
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
          ? `${confirm.user.companyName} suspended`
          : `${confirm.user.companyName} reactivated`
      );
      setConfirm(null);
      setSelected(null);
    } catch {
      toast.error("Could not update the company account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Corporate accounts"
        description="Manage company fleets, seats and account standing."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Corporate accounts" value={corporates.length} icon={Building2} hint="Companies on the platform" />
        <StatCard label="Active" value={corporates.filter((user) => user.status === "active").length} icon={UserCheck} tone="success" hint="Companies with access" />
        <StatCard label="Fleet vehicles" value={vehicles.filter((vehicle) => corporates.some((user) => user.id === vehicle.ownerId)).length} icon={Car} hint="Across all companies" />
        <StatCard label="Team members" value={employees.filter((employee) => employee.status === "active").length} icon={UserCheck} hint="Active employee seats" />
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search company, contact or email" className="pl-9" />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[150px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Fleet</TableHead>
                  <TableHead>Seats</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((user) => {
                  const subscription = subscriptionByUser[user.id];
                  const plan = subscription ? getPlan(subscription.planId) : null;
                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <p className="font-medium text-navy">{user.companyName}</p>
                        <p className="text-xs text-muted-foreground">{user.companyRegNumber}</p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm text-navy">{user.fullName}</p>
                        <p className="text-xs text-muted-foreground">{user.businessEmail || user.email}</p>
                      </TableCell>
                      <TableCell>{vehicles.filter((vehicle) => vehicle.ownerId === user.id).length}</TableCell>
                      <TableCell>{employees.filter((employee) => employee.companyOwnerId === user.id).length}</TableCell>
                      <TableCell>
                        <p className="text-sm text-navy">{plan?.name || "No plan"}</p>
                        {subscription && <StatusBadge status={subscription.status} className="mt-1" />}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
                      <TableCell><StatusBadge status={user.status} /></TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label={`Actions for ${user.companyName}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuLabel>Manage company</DropdownMenuLabel>
                            <DropdownMenuItem onSelect={() => setSelected(user)}>
                              <Eye className="h-4 w-4" /> View details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {user.status === "active" ? (
                              <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setConfirm({ user, nextStatus: "suspended" })}>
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
                    <TableCell colSpan={8} className="py-10 text-center text-sm text-muted-foreground">
                      No corporate accounts match your filters.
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
            <DialogTitle>{selected?.companyName}</DialogTitle>
            <DialogDescription>{selected?.companyRegNumber}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="divide-y">
                <InfoRow label="Primary contact" value={selected.fullName} />
                <InfoRow label="Business email" value={selected.businessEmail} />
                <InfoRow label="Business phone" value={selected.businessPhone} />
                <InfoRow label="Joined" value={formatDate(selected.createdAt)} />
                <InfoRow label="Status"><StatusBadge status={selected.status} /></InfoRow>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border bg-muted/30 p-3 text-center">
                  <p className="text-lg font-semibold text-navy">{vehicles.filter((vehicle) => vehicle.ownerId === selected.id).length}</p>
                  <p className="text-xs text-muted-foreground">Vehicles</p>
                </div>
                <div className="rounded-lg border bg-muted/30 p-3 text-center">
                  <p className="text-lg font-semibold text-navy">{employees.filter((employee) => employee.companyOwnerId === selected.id).length}</p>
                  <p className="text-xs text-muted-foreground">Employees</p>
                </div>
              </div>
              {selected.status === "active" ? (
                <Button variant="destructive" className="w-full" onClick={() => setConfirm({ user: selected, nextStatus: "suspended" })}>
                  <Ban className="h-4 w-4" /> Suspend this company
                </Button>
              ) : (
                <Button variant="accent" className="w-full" onClick={() => setConfirm({ user: selected, nextStatus: "active" })}>
                  <CheckCircle2 className="h-4 w-4" /> Reactivate this company
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={confirm?.nextStatus === "suspended" ? "Suspend company account?" : "Reactivate company account?"}
        description={
          confirm?.nextStatus === "suspended"
            ? `${confirm?.user.companyName} and its employees will lose access until reactivated.`
            : `${confirm?.user.companyName} and its employees will regain access.`
        }
        confirmLabel={busy ? "Updating…" : confirm?.nextStatus === "suspended" ? "Suspend" : "Reactivate"}
        destructive={confirm?.nextStatus === "suspended"}
        onConfirm={confirmAction}
      />
    </div>
  );
}
