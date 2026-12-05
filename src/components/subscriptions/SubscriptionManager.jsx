import { useMemo, useState } from "react";
import { Check, CreditCard, RefreshCcw, Sparkles, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useUserData } from "@/hooks/useUserData";
import { subscriptionService } from "@/services/subscriptionService";
import { getPlansForAudience, planPrice } from "@/constants/plans";
import { formatCurrency, formatDate } from "@/utils/format";
import { cn } from "@/utils/cn";

export function SubscriptionManager({ userId, audience = "individual" }) {
  const { subscription, plan, vehicles, documents } = useUserData(userId);
  const plans = getPlansForAudience(audience);
  const [billing, setBilling] = useState(subscription?.billing || "monthly");
  const [pendingPlan, setPendingPlan] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [renewOpen, setRenewOpen] = useState(false);
  const [processing, setProcessing] = useState(false);

  const currentPlanId = subscription?.planId;
  const isActive = subscription?.status === "active";
  const vehicleLimit = plan?.vehicleLimit ?? 0;
  const documentLimit = plan?.documentLimit ?? 0;

  const summary = useMemo(
    () => ({
      vehicles: vehicles.length,
      documents: documents.length,
    }),
    [vehicles, documents]
  );

  async function confirmSubscribe() {
    if (!pendingPlan) return;
    setProcessing(true);
    try {
      await subscriptionService.subscribe(userId, pendingPlan.id, billing);
      toast.success(`${pendingPlan.name} plan activated.`);
      setConfirmOpen(false);
      setPendingPlan(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setProcessing(false);
    }
  }

  async function confirmCancel() {
    setProcessing(true);
    try {
      await subscriptionService.cancel(userId);
      toast.success("Subscription cancelled. Existing records remain available.");
      setCancelOpen(false);
    } finally {
      setProcessing(false);
    }
  }

  async function confirmRenew() {
    setProcessing(true);
    try {
      await subscriptionService.renew(userId);
      toast.success("Subscription reactivated.");
      setRenewOpen(false);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="space-y-6">
      {!isActive && (
        <Card className="border-warning/40 bg-warning/5">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-navy">Your subscription is {subscription?.status || "not active"}.</p>
              <p className="text-sm text-muted-foreground">
                You can still view existing vehicles and documents. Renew or choose a plan to upload and renew documents again.
              </p>
            </div>
            {subscription && (
              <Button variant="accent" onClick={() => setRenewOpen(true)}>
                <RefreshCcw className="h-4 w-4" /> Renew subscription
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Current plan</CardTitle>
              <CardDescription>Manage your Haverity HVHY subscription.</CardDescription>
            </div>
            {subscription ? <StatusBadge status={subscription.status} /> : <Badge variant="muted">No plan</Badge>}
          </CardHeader>
          <CardContent className="space-y-4">
            {subscription ? (
              <>
                <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-border bg-muted/20 p-4">
                  <div>
                    <p className="font-display text-xl font-bold text-navy">{plan?.name} plan</p>
                    <p className="text-sm text-muted-foreground capitalize">{subscription.billing} billing</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-2xl font-bold text-navy">{formatCurrency(subscription.amount)}</p>
                    <p className="text-xs text-muted-foreground">per {subscription.billing === "annual" ? "year" : "month"}</p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Vehicles</span>
                      <span className="font-medium text-navy">{summary.vehicles} / {vehicleLimit}</span>
                    </div>
                    <Progress value={vehicleLimit ? Math.min((summary.vehicles / vehicleLimit) * 100, 100) : 0} />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Documents</span>
                      <span className="font-medium text-navy">{summary.documents} / {documentLimit}</span>
                    </div>
                    <Progress value={documentLimit ? Math.min((summary.documents / documentLimit) * 100, 100) : 0} />
                  </div>
                </div>
                <Separator />
                <div className="grid gap-2 text-sm sm:grid-cols-2">
                  <p className="text-muted-foreground">Started: <span className="font-medium text-navy">{formatDate(subscription.startedAt)}</span></p>
                  <p className="text-muted-foreground">
                    {isActive ? "Renews" : "Ended"}: <span className="font-medium text-navy">{formatDate(subscription.renewsAt)}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {isActive ? (
                    <Button variant="outline" onClick={() => setCancelOpen(true)} disabled={processing}>
                      <XCircle className="h-4 w-4" /> Cancel subscription
                    </Button>
                  ) : (
                    <Button variant="accent" onClick={() => setRenewOpen(true)} disabled={processing}>
                      <RefreshCcw className="h-4 w-4" /> Renew subscription
                    </Button>
                  )}
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-6 text-center">
                <p className="font-medium text-navy">No active subscription</p>
                <p className="mt-1 text-sm text-muted-foreground">Choose a plan below to start tracking your vehicles.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><CreditCard className="h-4 w-4" /> Billing</CardTitle>
            <CardDescription>Manage your payment details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              Card details are handled securely. You can pay by card or bank transfer.
            </p>
            <div className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
              Reminder intervals are configurable: 30, 14, 7 and 3 days before expiry.
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-navy">Available plans</h2>
          <p className="text-sm text-muted-foreground">Switch or upgrade at any time. Prices are in Nigerian Naira.</p>
        </div>
        <Tabs value={billing} onValueChange={setBilling}>
          <TabsList>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="annual">Annual</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {plans.map((item) => {
          const isCurrent = item.id === currentPlanId;
          const price = planPrice(item, billing);
          return (
            <Card
              key={item.id}
              className={cn(
                "relative flex flex-col",
                item.highlighted && "border-accent/40 shadow-sm",
                isCurrent && "border-primary/50 ring-1 ring-primary/20"
              )}
            >
              {item.highlighted && !isCurrent && (
                <span className="absolute -top-3 left-4 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground">
                  Most popular
                </span>
              )}
              {isCurrent && (
                <span className="absolute -top-3 left-4 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
                  Current plan
                </span>
              )}
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{item.name}</CardTitle>
                  {item.highlighted && <Sparkles className="h-4 w-4 text-accent" />}
                </div>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col">
                <p className="font-display text-2xl font-bold text-navy">
                  {formatCurrency(price)}
                  <span className="ml-1 text-sm font-normal text-muted-foreground">/{billing === "annual" ? "year" : "month"}</span>
                </p>
                {billing === "annual" && (
                  <p className="mt-1 text-xs text-success">Annual billing saves {formatCurrency(item.monthlyPrice * 12 - item.annualPrice)}</p>
                )}
                <ul className="mt-4 flex-1 space-y-2">
                  {item.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  className="mt-5 w-full"
                  variant={isCurrent && isActive ? "outline" : "accent"}
                  disabled={(isCurrent && isActive) || processing}
                  onClick={() => {
                    if (isCurrent && !isActive) {
                      setRenewOpen(true);
                      return;
                    }
                    setPendingPlan(item);
                    setConfirmOpen(true);
                  }}
                >
                  {isCurrent && isActive ? "Current plan" : isCurrent ? "Reactivate plan" : subscription ? "Switch to this plan" : "Choose plan"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={pendingPlan ? `Confirm ${pendingPlan.name} plan` : "Confirm plan"}
        description={
          pendingPlan ? (
            <span>
              This will charge a {billing} payment of <strong>{formatCurrency(planPrice(pendingPlan, billing))}</strong> for the{" "}
              {pendingPlan.name} plan.
            </span>
          ) : ""
        }
        confirmLabel={processing ? "Processing…" : "Confirm payment"}
        onConfirm={confirmSubscribe}
      />
      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel subscription?"
        description="Your subscription will be marked cancelled. Existing vehicles and documents remain viewable, but premium actions are blocked until you renew."
        confirmLabel="Cancel subscription"
        destructive
        onConfirm={confirmCancel}
      />
      <ConfirmDialog
        open={renewOpen}
        onOpenChange={setRenewOpen}
        title="Renew subscription?"
        description="This will renew your current plan and charge the applicable amount."
        confirmLabel="Renew now"
        onConfirm={confirmRenew}
      />
    </div>
  );
}
