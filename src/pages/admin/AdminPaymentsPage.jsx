import { useState } from "react";
import { CircleDollarSign, CreditCard, Search, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { InfoRow } from "@/components/common/InfoRow";
import { useDataStore } from "@/store/dataStore";
import { getPlan } from "@/constants/plans";
import { formatCurrency, formatDate, formatDateTime, titleCase } from "@/utils/format";

export default function AdminPaymentsPage() {
  const payments = useDataStore((state) => state.payments);
  const users = useDataStore((state) => state.users);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState(null);

  const userMap = Object.fromEntries(users.map((user) => [user.id, user]));
  const revenue = payments
    .filter((payment) => payment.status === "successful")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);
  const pending = payments.filter((payment) => payment.status === "pending");
  const channels = [...new Set(payments.map((payment) => payment.channel))];

  const filtered = payments.filter((payment) => {
    const user = userMap[payment.userId];
    const haystack = `${payment.reference} ${user?.companyName || ""} ${user?.fullName || ""} ${user?.email || ""} ${payment.channel}`.toLowerCase();
    if (query && !haystack.includes(query.toLowerCase())) return false;
    if (status !== "all" && payment.status !== status) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Subscription payments and reconciliation records."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total received" value={formatCurrency(revenue)} icon={CircleDollarSign} tone="success" hint="Successful payments" />
        <StatCard label="Successful" value={payments.filter((payment) => payment.status === "successful").length} icon={Wallet} hint={`${channels.length} channels`} />
        <StatCard label="Pending" value={pending.length} icon={CreditCard} tone="warning" hint={formatCurrency(pending.reduce((total, payment) => total + Number(payment.amount || 0), 0))} />
        <StatCard label="Failed" value={payments.filter((payment) => payment.status === "failed").length} icon={CreditCard} tone="danger" hint="Needs follow-up" />
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reference, account or channel" className="pl-9" />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="successful">Successful</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Account</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((payment) => {
                  const user = userMap[payment.userId];
                  const plan = getPlan(payment.planId);
                  return (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium text-navy">{payment.reference}</TableCell>
                      <TableCell>
                        <p className="text-sm text-navy">{user?.companyName || user?.fullName || "Unknown"}</p>
                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{plan?.name || payment.planId}</TableCell>
                      <TableCell>{formatCurrency(payment.amount)}</TableCell>
                      <TableCell className="text-muted-foreground">{payment.channel}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(payment.paidAt)}</TableCell>
                      <TableCell><StatusBadge status={payment.status} /></TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => setSelected(payment)}>Receipt</Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="py-10 text-center text-sm text-muted-foreground">
                      No payments match your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Payment receipt</DialogTitle>
            <DialogDescription>{selected?.reference}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="divide-y">
                <InfoRow label="Account" value={userMap[selected.userId]?.companyName || userMap[selected.userId]?.fullName} />
                <InfoRow label="Email" value={userMap[selected.userId]?.email} />
                <InfoRow label="Plan" value={getPlan(selected.planId)?.name || selected.planId} />
                <InfoRow label="Billing" value={titleCase(selected.billing)} />
                <InfoRow label="Amount" value={formatCurrency(selected.amount)} />
                <InfoRow label="Channel" value={selected.channel} />
                <InfoRow label="Paid" value={formatDateTime(selected.paidAt)} />
                <InfoRow label="Status"><StatusBadge status={selected.status} /></InfoRow>
              </div>
              <p className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                This receipt confirms the payment recorded for this subscription.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
