import { useState } from "react";
import { addMonths, addYears, differenceInCalendarDays, parseISO } from "date-fns";
import { CircleDollarSign, MoreHorizontal, RefreshCcw, Search, Wallet, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useDataStore } from "@/store/dataStore";
import { getPlan } from "@/constants/plans";
import { formatCurrency, formatDate } from "@/utils/format";

export default function AdminSubscriptionsPage() {
  const subscriptions = useDataStore((state) => state.subscriptions);
  const users = useDataStore((state) => state.users);
  const updateSubscription = useDataStore((state) => state.updateSubscription);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [confirm, setConfirm] = useState(null);

  const userMap = Object.fromEntries(users.map((user) => [user.id, user]));
  const active = subscriptions.filter((subscription) => subscription.status === "active");
  const activeValue = active.reduce((total, subscription) => total + Number(subscription.amount || 0), 0);
  const dueSoon = active.filter((subscription) => {
    const days = differenceInCalendarDays(parseISO(subscription.renewsAt), new Date());
    return days >= 0 && days <= 30;
  }).length;

  const filtered = subscriptions.filter((subscription) => {
    const user = userMap[subscription.userId];
    const plan = getPlan(subscription.planId);
    const haystack = `${user?.companyName || ""} ${user?.fullName || ""} ${user?.email || ""} ${plan?.name || ""} ${subscription.id}`.toLowerCase();
    if (query && !haystack.includes(query.toLowerCase())) return false;
    if (status !== "all" && subscription.status !== status) return false;
    return true;
  });

  const confirmAction = () => {
    if (!confirm) return;
    const { subscription, nextStatus } = confirm;
    if (nextStatus === "active") {
      const renewsAt = subscription.billing === "annual"
        ? addYears(new Date(), 1).toISOString()
        : addMonths(new Date(), 1).toISOString();
      updateSubscription(subscription.id, { status: "active", renewsAt, reactivatedAt: new Date().toISOString() });
      toast.success("Subscription reactivated");
    } else {
      updateSubscription(subscription.id, { status: "cancelled", cancelledAt: new Date().toISOString() });
      toast.success("Subscription cancelled");
    }
    setConfirm(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscriptions"
        description="Manage plan status and renewals across individual and corporate accounts."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active subscriptions" value={active.length} icon={Wallet} tone="success" hint="Currently billing" />
        <StatCard label="Expired" value={subscriptions.filter((subscription) => subscription.status === "expired").length} icon={XCircle} tone="danger" hint="Access restricted" />
        <StatCard label="Renewals due" value={dueSoon} icon={RefreshCcw} tone="warning" hint="Within 30 days" />
        <StatCard label="Active plan value" value={formatCurrency(activeValue)} icon={CircleDollarSign} hint="Current billing value" />
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search account, plan or subscription ID" className="pl-9" />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="trialing">Trialing</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Billing</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Renews</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((subscription) => {
                  const user = userMap[subscription.userId];
                  const plan = getPlan(subscription.planId);
                  return (
                    <TableRow key={subscription.id}>
                      <TableCell>
                        <p className="font-medium text-navy">{user?.companyName || user?.fullName || "Unknown account"}</p>
                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm text-navy">{plan?.name || subscription.planId}</p>
                        <p className="text-xs capitalize text-muted-foreground">{subscription.planId.split("-")[0]}</p>
                      </TableCell>
                      <TableCell className="capitalize text-muted-foreground">{subscription.billing}</TableCell>
                      <TableCell>{formatCurrency(subscription.amount)}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(subscription.startedAt)}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(subscription.renewsAt)}</TableCell>
                      <TableCell><StatusBadge status={subscription.status} /></TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label="Subscription actions">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuLabel>Manage subscription</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {subscription.status === "active" ? (
                              <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setConfirm({ subscription, nextStatus: "cancelled" })}>
                                <XCircle className="h-4 w-4" /> Cancel subscription
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onSelect={() => setConfirm({ subscription, nextStatus: "active" })}>
                                <RefreshCcw className="h-4 w-4" /> Reactivate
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
                      No subscriptions match your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={confirm?.nextStatus === "cancelled" ? "Cancel subscription?" : "Reactivate subscription?"}
        description={
          confirm?.nextStatus === "cancelled"
            ? `Billing will stop for ${userMap[confirm?.subscription.userId]?.companyName || userMap[confirm?.subscription.userId]?.fullName}.`
            : `The subscription will become active and the renewal date will roll forward.`
        }
        confirmLabel={confirm?.nextStatus === "cancelled" ? "Cancel subscription" : "Reactivate"}
        destructive={confirm?.nextStatus === "cancelled"}
        onConfirm={confirmAction}
      />
    </div>
  );
}
