import { addDays } from "date-fns";

const iso = (d) => d.toISOString();

export const SUBSCRIPTIONS = [
  {
    id: "sub-ind-1",
    userId: "u-individual",
    planId: "individual-professional",
    billing: "monthly",
    status: "active",
    startedAt: iso(addDays(new Date(), -12)),
    renewsAt: iso(addDays(new Date(), 18)),
    amount: 7500,
  },
  {
    id: "sub-corp-1",
    userId: "u-corporate",
    planId: "corporate-business",
    billing: "annual",
    status: "active",
    startedAt: iso(addDays(new Date(), -155)),
    renewsAt: iso(addDays(new Date(), 210)),
    amount: 250000,
  },
  {
    id: "sub-ind-2",
    userId: "u-ind-2",
    planId: "individual-starter",
    billing: "monthly",
    status: "active",
    startedAt: iso(addDays(new Date(), -20)),
    renewsAt: iso(addDays(new Date(), 10)),
    amount: 2500,
  },
  {
    id: "sub-ind-3",
    userId: "u-ind-3",
    planId: "individual-starter",
    billing: "monthly",
    status: "expired",
    startedAt: iso(addDays(new Date(), -40)),
    renewsAt: iso(addDays(new Date(), -10)),
    amount: 2500,
  },
  {
    id: "sub-corp-2",
    userId: "u-corp-2",
    planId: "corporate-enterprise",
    billing: "annual",
    status: "active",
    startedAt: iso(addDays(new Date(), -90)),
    renewsAt: iso(addDays(new Date(), 275)),
    amount: 600000,
  },
  {
    id: "sub-corp-3",
    userId: "u-corp-3",
    planId: "corporate-business",
    billing: "monthly",
    status: "expired",
    startedAt: iso(addDays(new Date(), -70)),
    renewsAt: iso(addDays(new Date(), -40)),
    amount: 25000,
  },
];

export const SUBSCRIPTION_MAP = SUBSCRIPTIONS.reduce((acc, sub) => {
  acc[sub.id] = sub;
  return acc;
}, {});

export function generateSubscriptionId() {
  return `sub-${Math.random().toString(36).slice(2, 8)}`;
}
