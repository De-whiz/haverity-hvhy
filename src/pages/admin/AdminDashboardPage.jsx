import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Car,
  CircleDollarSign,
  FileText,
  Users,
  Wallet,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DocumentStatusChart } from "@/components/charts/DocumentStatusChart";
import { useDataStore } from "@/store/dataStore";
import { getExpiryStatus } from "@/utils/expiry";
import { formatCurrency, formatDate, formatRelative } from "@/utils/format";

export default function AdminDashboardPage() {
  const users = useDataStore((state) => state.users);
  const vehicles = useDataStore((state) => state.vehicles);
  const documents = useDataStore((state) => state.documents);
  const subscriptions = useDataStore((state) => state.subscriptions);
  const payments = useDataStore((state) => state.payments);
  const corrections = useDataStore((state) => state.corrections);
  const activity = useDataStore((state) => state.activity);

  const userMap = Object.fromEntries(users.map((user) => [user.id, user]));
  const vehicleMap = Object.fromEntries(vehicles.map((vehicle) => [vehicle.id, vehicle]));

  const statusCounts = documents.reduce(
    (acc, document) => {
      const status = getExpiryStatus(document.expirationDate);
      acc[status.key] = (acc[status.key] || 0) + 1;
      return acc;
    },
    { valid: 0, expiring: 0, expired: 0, unknown: 0 }
  );

  const revenue = payments
    .filter((payment) => payment.status === "successful")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);
  const activeSubscriptions = subscriptions.filter((subscription) => subscription.status === "active").length;
  const pendingVerification = documents.filter((document) => document.verificationStatus === "pending");
  const recentUsers = [...users].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const pendingCorrections = corrections.filter((correction) => correction.status === "pending");
  const recentActivity = [...activity].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform overview"
        description={`${format(new Date(), "EEEE, dd MMMM yyyy")} · Administration across all Haverity HVHY accounts.`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/admin/notifications">Send notification</Link>
            </Button>
            <Button asChild variant="accent">
              <Link to="/admin/verification">Review verification <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={users.length} icon={Users} hint={`${users.filter((user) => user.accountType === "corporate").length} corporate accounts`} />
        <StatCard label="Vehicles" value={vehicles.length} icon={Car} hint={`${documents.length} documents tracked`} />
        <StatCard label="Pending verification" value={pendingVerification.length} icon={BadgeCheck} tone="warning" hint="Documents awaiting review" />
        <StatCard label="Revenue" value={formatCurrency(revenue)} icon={CircleDollarSign} tone="success" hint={`${activeSubscriptions} active subscriptions`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Verification queue</CardTitle>
                <CardDescription>Documents pending administrative verification.</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/admin/verification">Open queue <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </CardHeader>
            <CardContent>
              {pendingVerification.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">No documents are awaiting verification.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {pendingVerification.slice(0, 6).map((document) => {
                    const owner = userMap[document.ownerId];
                    const vehicle = vehicleMap[document.vehicleId];
                    return (
                      <li key={document.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-warning/15 text-[#8a5a00]">
                            <FileText className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="font-medium text-navy">{document.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {owner?.companyName || owner?.fullName} · {vehicle?.registrationNumber} · {document.number}
                            </p>
                          </div>
                        </div>
                        <Button asChild size="sm" variant="outline">
                          <Link to="/admin/verification">Review</Link>
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 sm:grid-cols-2">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle>Recent users</CardTitle>
                <Button asChild variant="ghost" size="sm"><Link to="/admin/users">All</Link></Button>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {recentUsers.map((user) => (
                    <li key={user.id} className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-navy">{user.companyName || user.fullName}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                      <StatusBadge status={user.status} />
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle>Correction requests</CardTitle>
                <Button asChild variant="ghost" size="sm"><Link to="/admin/vehicles">Vehicles</Link></Button>
              </CardHeader>
              <CardContent>
                {pendingCorrections.length === 0 ? (
                  <p className="py-4 text-sm text-muted-foreground">No pending correction requests.</p>
                ) : (
                  <ul className="space-y-3">
                    {pendingCorrections.map((request) => (
                      <li key={request.id} className="text-sm">
                        <p className="font-medium text-navy">{vehicleMap[request.vehicleId]?.registrationNumber || "Vehicle"} · {request.field}</p>
                        <p className="text-xs text-muted-foreground">
                          {request.currentValue} → {request.requestedValue}
                        </p>
                        <p className="text-[11px] text-muted-foreground">{formatRelative(request.createdAt)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-6">
          <DocumentStatusChart counts={statusCounts} />

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Wallet className="h-4 w-4" /> Subscription snapshot</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Active</span>
                <span className="font-semibold text-navy">{activeSubscriptions}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Cancelled</span>
                <span className="font-semibold text-navy">{subscriptions.filter((sub) => sub.status === "cancelled").length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Expired</span>
                <span className="font-semibold text-navy">{subscriptions.filter((sub) => sub.status === "expired").length}</span>
              </div>
              <Button asChild variant="outline" size="sm" className="mt-2 w-full">
                <Link to="/admin/subscriptions">Manage subscriptions</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {recentActivity.map((item) => (
                  <li key={item.id} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <div>
                      <p className="text-sm text-navy">{item.description}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {userMap[item.userId]?.companyName || userMap[item.userId]?.fullName} · {formatRelative(item.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Building2 className="h-4 w-4" /> Accounts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="text-muted-foreground">Individuals: <span className="font-semibold text-navy">{users.filter((user) => user.accountType === "individual").length}</span></p>
              <p className="text-muted-foreground">Corporate: <span className="font-semibold text-navy">{users.filter((user) => user.accountType === "corporate").length}</span></p>
              <p className="text-muted-foreground">Suspended: <span className="font-semibold text-navy">{users.filter((user) => user.status === "suspended").length}</span></p>
              <p className="text-muted-foreground">Last sync: <span className="font-semibold text-navy">{formatDate(new Date())}</span></p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
