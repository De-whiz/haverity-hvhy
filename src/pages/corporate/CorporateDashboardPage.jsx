import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowRight,
  Bus,
  CalendarClock,
  CreditCard,
  FileText,
  ShieldCheck,
  UserPlus,
  Users,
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

export default function CorporateDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { vehicleStatus, vehicles, documents, statusCounts, subscription, plan, employees, activity } = useUserData(user?.id);

  const vehicleMap = Object.fromEntries(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const attention = vehicleStatus
    .filter((vehicle) => vehicle.overall === "expired" || vehicle.overall === "expiring")
    .sort((a, b) => b.expired - a.expired || b.expiring - a.expiring)
    .slice(0, 5);
  const priority = documents
    .filter((document) => document.expiry.key === "expired" || document.expiry.key === "expiring")
    .sort((a, b) => (a.expiry.days ?? 0) - (b.expiry.days ?? 0))
    .slice(0, 5);
  const activeEmployees = employees.filter((employee) => employee.status === "active").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={user?.companyName || "Corporate dashboard"}
        description={`${format(new Date(), "EEEE, dd MMMM yyyy")} · Fleet-wide document compliance overview.`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/corporate/employees"><UserPlus className="h-4 w-4" /> Invite team</Link>
            </Button>
            <Button asChild variant="accent">
              <Link to="/corporate/fleet/register"><Bus className="h-4 w-4" /> Add fleet vehicle</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Fleet vehicles"
          value={vehicles.length}
          icon={Bus}
          hint={plan ? `${vehicles.length} of ${plan.vehicleLimit} plan slots` : "No active plan"}
        />
        <StatCard label="Valid documents" value={statusCounts.valid} icon={ShieldCheck} tone="success" hint="More than 30 days remaining" />
        <StatCard label="Expiring soon" value={statusCounts.expiring} icon={CalendarClock} tone="warning" hint="Within the next 30 days" />
        <StatCard label="Expired" value={statusCounts.expired} icon={CalendarClock} tone="danger" hint="Fleet action required" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Fleet requiring attention</CardTitle>
                <CardDescription>Vehicles with expired or expiring documents.</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/corporate/fleet">View fleet <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </CardHeader>
            <CardContent>
              {attention.length === 0 ? (
                <EmptyState
                  icon={ShieldCheck}
                  title="Fleet is compliant"
                  description="No vehicles currently have expired or expiring documents."
                  className="py-8"
                />
              ) : (
                <ul className="divide-y divide-border">
                  {attention.map((vehicle) => (
                    <li key={vehicle.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <Link to={`/corporate/fleet/${vehicle.id}`} className="group flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Bus className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-medium text-navy group-hover:text-primary">{vehicle.registrationNumber}</p>
                          <p className="text-xs text-muted-foreground">{vehicle.make} {vehicle.model} · {vehicle.documentCount} documents</p>
                        </div>
                      </Link>
                      <div className="flex items-center gap-3 pl-12 sm:pl-0">
                        <div className="text-right text-xs">
                          <p className="text-destructive">{vehicle.expired} expired</p>
                          <p className="text-[#8a5a00]">{vehicle.expiring} expiring</p>
                        </div>
                        <StatusBadge status={vehicle.overall} />
                        <Button asChild size="sm" variant="outline">
                          <Link to={`/corporate/fleet/${vehicle.id}`}>Open</Link>
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Priority renewals</CardTitle>
                <CardDescription>Fleet documents needing renewal soonest.</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/corporate/expiry-calendar">Expiry calendar <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </CardHeader>
            <CardContent>
              {priority.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">No urgent renewals in the fleet right now.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {priority.map((document) => {
                    const vehicle = vehicleMap[document.vehicleId];
                    const days = document.expiry.days;
                    return (
                      <li key={document.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <Link to={`/corporate/documents/${document.id}`} className="group flex items-center gap-2.5">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium text-navy group-hover:text-primary">{document.name}</p>
                            <p className="text-xs text-muted-foreground">{vehicle?.registrationNumber} · {document.number}</p>
                          </div>
                        </Link>
                        <div className="flex items-center gap-3 pl-6 sm:pl-0">
                          <div className="text-right">
                            <p className="text-xs font-medium text-navy">{formatDate(document.expirationDate)}</p>
                            <p className={cn("text-[11px]", days < 0 ? "text-destructive" : "text-[#8a5a00]")}>{daysLabel(days)}</p>
                          </div>
                          <Button asChild size="sm" variant="outline">
                            <Link to={`/corporate/documents/${document.id}?renew=1`}>Renew</Link>
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <DocumentStatusChart counts={statusCounts} />

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><CreditCard className="h-4 w-4" /> Plan usage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {subscription ? (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-navy">{plan?.name} plan</p>
                      <p className="text-xs capitalize text-muted-foreground">{subscription.billing} billing</p>
                    </div>
                    <StatusBadge status={subscription.status} />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Vehicles</span>
                      <span>{vehicles.length} / {plan?.vehicleLimit}</span>
                    </div>
                    <Progress value={plan?.vehicleLimit ? Math.min((vehicles.length / plan.vehicleLimit) * 100, 100) : 0} />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Team members</span>
                      <span>{employees.length} / {plan?.userLimit}</span>
                    </div>
                    <Progress value={plan?.userLimit ? Math.min((employees.length / plan.userLimit) * 100, 100) : 0} />
                  </div>
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link to="/corporate/subscription">Manage plan</Link>
                  </Button>
                </>
              ) : (
                <Button asChild variant="accent" size="sm" className="w-full">
                  <Link to="/corporate/subscription">Choose a plan</Link>
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2"><Users className="h-4 w-4" /> Team</CardTitle>
              <Button asChild variant="ghost" size="sm"><Link to="/corporate/employees">Manage</Link></Button>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="text-muted-foreground"><span className="font-semibold text-navy">{activeEmployees}</span> active of {employees.length} members</p>
              <p className="text-xs text-muted-foreground">
                {employees.filter((employee) => employee.status === "invited").length} pending invitation(s)
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
            </CardHeader>
            <CardContent>
              {activity.length === 0 ? (
                <p className="text-sm text-muted-foreground">Fleet activity will appear here.</p>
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
