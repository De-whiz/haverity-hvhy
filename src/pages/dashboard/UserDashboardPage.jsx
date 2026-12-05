import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowRight,
  CalendarClock,
  Car,
  CreditCard,
  FileText,
  QrCode,
  ShieldCheck,
  UploadCloud,
  Wrench,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { DocumentStatusChart } from "@/components/charts/DocumentStatusChart";
import { useAuthStore } from "@/store/authStore";
import { useUserData } from "@/hooks/useUserData";
import { formatDate, formatRelative } from "@/utils/format";
import { daysLabel } from "@/utils/expiry";
import { cn } from "@/utils/cn";

export default function UserDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { vehicles, vehicleStatus, documents, statusCounts, subscription, plan, activity, maintenance } = useUserData(user?.id);

  const priority = documents
    .filter((document) => document.expiry.key === "expired" || document.expiry.key === "expiring")
    .sort((a, b) => (a.expiry.days ?? 0) - (b.expiry.days ?? 0))
    .slice(0, 6);
  const vehicleMap = Object.fromEntries(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const firstName = user?.fullName?.split(" ")[0] || "there";
  const openMaintenance = maintenance.filter((record) => record.status !== "completed").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description={`${format(new Date(), "EEEE, dd MMMM yyyy")} · Here is your document readiness overview.`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/dashboard/scan"><QrCode className="h-4 w-4" /> Scan document</Link>
            </Button>
            <Button asChild variant="accent">
              <Link to="/dashboard/vehicles/register"><Car className="h-4 w-4" /> Register vehicle</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Vehicles"
          value={vehicles.length}
          icon={Car}
          hint={plan ? `${vehicles.length} of ${plan.vehicleLimit} plan slots` : "No active plan"}
        />
        <StatCard label="Valid documents" value={statusCounts.valid} icon={ShieldCheck} tone="success" hint="More than 30 days remaining" />
        <StatCard label="Expiring soon" value={statusCounts.expiring} icon={CalendarClock} tone="warning" hint="Within the next 30 days" />
        <StatCard label="Expired" value={statusCounts.expired} icon={CalendarClock} tone="danger" hint="Immediate action needed" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Priority renewals</CardTitle>
                <CardDescription>Documents that need attention soonest.</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/dashboard/expiry-calendar">View calendar <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </CardHeader>
            <CardContent>
              {priority.length === 0 ? (
                <EmptyState
                  icon={ShieldCheck}
                  title="Everything looks valid"
                  description="No documents are expiring within the next 30 days. Keep uploading renewals to stay ahead."
                  className="py-8"
                />
              ) : (
                <ul className="divide-y divide-border">
                  {priority.map((document) => {
                    const vehicle = vehicleMap[document.vehicleId];
                    const days = document.expiry.days;
                    return (
                      <li key={document.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <Link to={`/dashboard/documents/${document.id}`} className="group flex min-w-0 items-start gap-3">
                          <span
                            className={cn(
                              "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                              days < 0 ? "bg-destructive/10 text-destructive" : "bg-warning/15 text-[#8a5a00]"
                            )}
                          >
                            <FileText className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-navy group-hover:text-primary">{document.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {vehicle?.registrationNumber} · {vehicle?.make} {vehicle?.model}
                            </p>
                          </div>
                        </Link>
                        <div className="flex items-center gap-3 pl-11 sm:pl-0">
                          <div className="text-right">
                            <p className="text-xs font-medium text-navy">{formatDate(document.expirationDate)}</p>
                            <p className={cn("text-[11px]", days < 0 ? "text-destructive" : "text-[#8a5a00]")}>{daysLabel(days)}</p>
                          </div>
                          <StatusBadge status={document.expiry.key} />
                          <Button asChild size="sm" variant="outline">
                            <Link to={`/dashboard/documents/${document.id}?renew=1`}>Renew</Link>
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>My vehicles</CardTitle>
                <CardDescription>Compliance status across your vehicles.</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/dashboard/vehicles">Manage <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </CardHeader>
            <CardContent>
              {vehicleStatus.length === 0 ? (
                <EmptyState
                  icon={Car}
                  title="No vehicles yet"
                  description="Register your first vehicle to start tracking its documents."
                  className="py-8"
                  action={<Button asChild variant="accent" size="sm"><Link to="/dashboard/vehicles/register">Register vehicle</Link></Button>}
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {vehicleStatus.slice(0, 4).map((vehicle) => (
                    <Link
                      key={vehicle.id}
                      to={`/dashboard/vehicles/${vehicle.id}`}
                      className="rounded-xl border border-border p-3 transition-colors hover:border-primary/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-navy">{vehicle.registrationNumber}</p>
                          <p className="text-xs text-muted-foreground">{vehicle.make} {vehicle.model} · {vehicle.year}</p>
                        </div>
                        <StatusBadge status={vehicle.overall} />
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">{vehicle.documentCount} document(s) tracked</p>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <DocumentStatusChart counts={statusCounts} />

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><CreditCard className="h-4 w-4" /> Subscription</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {subscription ? (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-navy">{plan?.name} plan</p>
                      <p className="text-xs text-muted-foreground capitalize">{subscription.billing} billing</p>
                    </div>
                    <StatusBadge status={subscription.status} />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Vehicle usage</span>
                      <span>{vehicles.length} / {plan?.vehicleLimit}</span>
                    </div>
                    <Progress value={plan?.vehicleLimit ? Math.min((vehicles.length / plan.vehicleLimit) * 100, 100) : 0} />
                  </div>
                  <p className="text-xs text-muted-foreground">Renews {formatDate(subscription.renewsAt)}</p>
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link to="/dashboard/subscription">Manage plan</Link>
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">No active subscription. Choose a plan to unlock uploads and renewals.</p>
                  <Button asChild variant="accent" size="sm" className="w-full">
                    <Link to="/dashboard/subscription">Choose a plan</Link>
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick actions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Button asChild variant="outline" className="justify-start">
                <Link to="/dashboard/documents"><UploadCloud className="h-4 w-4" /> Upload document</Link>
              </Button>
              <Button asChild variant="outline" className="justify-start">
                <Link to="/dashboard/scan"><QrCode className="h-4 w-4" /> Scan QR code</Link>
              </Button>
              <Button asChild variant="outline" className="justify-start">
                <Link to="/dashboard/maintenance"><Wrench className="h-4 w-4" /> Maintenance ({openMaintenance})</Link>
              </Button>
              <Button asChild variant="outline" className="justify-start">
                <Link to="/dashboard/notifications"><CalendarClock className="h-4 w-4" /> Notifications</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
            </CardHeader>
            <CardContent>
              {activity.length === 0 ? (
                <p className="text-sm text-muted-foreground">Your recent account activity will appear here.</p>
              ) : (
                <ul className="space-y-3">
                  {activity.slice(0, 5).map((item) => (
                    <li key={item.id} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <div>
                        <p className="text-sm text-navy">{item.description}</p>
                        <p className="text-[11px] text-muted-foreground">{formatRelative(item.createdAt)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
