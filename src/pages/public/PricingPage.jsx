import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Building2, UserRound, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PublicPageHero } from "@/components/public/PublicPageHero";
import { PLAN_CATALOG, planPrice } from "@/constants/plans";
import { formatCurrency } from "@/utils/format";
import { cn } from "@/utils/cn";

export default function PricingPage() {
  const [billing, setBilling] = useState("monthly");
  const [audience, setAudience] = useState("individual");
  const plans = PLAN_CATALOG.filter((plan) => plan.audience === audience);

  return (
    <div>
      <PublicPageHero
        title="Simple plans, configurable for every need"
        description="Choose monthly or annual billing and select the account type that matches how you manage vehicles."
      />

      <section className="py-14 sm:py-20">
        <div className="container-page">
          <div className="flex flex-col items-center gap-5">
            <div className="inline-flex rounded-lg border border-border bg-white p-1" role="group" aria-label="Billing cycle">
              {[
                { key: "monthly", label: "Monthly" },
                { key: "annual", label: "Annual · save 2 months" },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setBilling(option.key)}
                  className={cn(
                    "rounded-md px-4 py-2 text-sm font-medium transition-colors",
                    billing === option.key ? "bg-navy text-white" : "text-muted-foreground hover:text-navy"
                  )}
                  aria-pressed={billing === option.key}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-lg border border-border bg-white p-1" role="group" aria-label="Account type">
              {[
                { key: "individual", label: "Individual", icon: UserRound },
                { key: "corporate", label: "Corporate", icon: Building2 },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setAudience(option.key)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors",
                    audience === option.key ? "bg-navy text-white" : "text-muted-foreground hover:text-navy"
                  )}
                  aria-pressed={audience === option.key}
                >
                  <option.icon className="h-4 w-4" /> {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mx-auto mt-3 flex max-w-xl items-start gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            All prices are in Nigerian Naira (₦) and include the features listed for each plan.
          </div>

          <div className={cn("mt-10 grid gap-6", plans.length > 2 ? "lg:grid-cols-3" : "mx-auto max-w-3xl lg:grid-cols-2")}>
            {plans.map((plan) => (
              <Card key={plan.id} className={cn("relative flex flex-col", plan.highlighted && "border-accent/40 shadow-soft")}>
                {plan.highlighted && (
                  <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-0.5 text-[11px] font-semibold text-white">
                    Recommended
                  </span>
                )}
                <CardContent className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold text-navy">{plan.name}</h3>
                    <Badge variant="muted">{plan.audience === "corporate" ? "Corporate" : "Individual"}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                  <div className="mt-5">
                    <span className="font-display text-3xl font-extrabold text-navy">
                      {formatCurrency(planPrice(plan, billing))}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {billing === "annual" ? "/year" : "/month"}
                    </span>
                    {billing === "annual" && (
                      <p className="mt-1 text-xs text-accent">
                        Equivalent to {formatCurrency(Math.round(plan.annualPrice / 12))}/month
                      </p>
                    )}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-muted/40 p-3 text-center">
                    <div>
                      <p className="text-sm font-bold text-navy">{plan.vehicleLimit}</p>
                      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Vehicles</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-navy">{plan.documentLimit}</p>
                      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Documents</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-navy">{plan.userLimit}</p>
                      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Users</p>
                    </div>
                  </div>
                  <ul className="mt-5 flex-1 space-y-2.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {feature}
                      </li>
                    ))}
                  </ul>
                  <Button className="mt-6 w-full" variant={plan.highlighted ? "accent" : "outline"} asChild>
                    <Link to={`/register?type=${plan.audience}&plan=${plan.id}`}>Choose {plan.name}</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
