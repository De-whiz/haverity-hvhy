import { Download, Receipt } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/common/EmptyState";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useUserData } from "@/hooks/useUserData";
import { getPlan } from "@/constants/plans";
import { formatCurrency, formatDate } from "@/utils/format";

export function BillingHistory({ userId }) {
  const { payments } = useUserData(userId);
  const successful = payments.filter((payment) => payment.status === "successful");
  const totalPaid = successful.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const lastPayment = payments[0];

  function downloadReceipt(payment) {
    toast.success("Receipt ready", {
      description: `Your receipt for ${payment.reference} is ready to download.`,
    });
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card><CardContent className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Total paid</p>
          <p className="mt-1 font-display text-2xl font-bold text-navy">{formatCurrency(totalPaid)}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Successful payments</p>
          <p className="mt-1 font-display text-2xl font-bold text-navy">{successful.length}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Last payment</p>
          <p className="mt-1 font-display text-2xl font-bold text-navy">{lastPayment ? formatDate(lastPayment.paidAt) : "—"}</p>
        </CardContent></Card>
      </div>

      {payments.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No payments yet"
          description="Your billing history will appear here after your first subscription payment."
        />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Billing</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Receipt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-mono text-xs">{payment.reference}</TableCell>
                  <TableCell className="text-sm">{getPlan(payment.planId)?.name || payment.planId}</TableCell>
                  <TableCell className="text-sm font-medium">{formatCurrency(payment.amount)}</TableCell>
                  <TableCell className="text-sm capitalize text-muted-foreground">{payment.billing}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{payment.channel}</TableCell>
                  <TableCell className="text-sm">{formatDate(payment.paidAt)}</TableCell>
                  <TableCell><StatusBadge status={payment.status} /></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => downloadReceipt(payment)}>
                      <Download className="h-4 w-4" /> Receipt
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
