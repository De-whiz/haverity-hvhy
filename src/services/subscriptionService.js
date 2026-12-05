import { useDataStore } from "@/store/dataStore";
import { generateSubscriptionId } from "@/data/subscriptions";
import { getPlan, planPrice } from "@/constants/plans";
import { addDays, addMonths, addYears } from "date-fns";
import { delay } from "./api";

function nextRenewal(billing) {
  const now = new Date();
  return billing === "annual" ? addYears(now, 1) : addMonths(now, 1);
}

export const subscriptionService = {
  async getForUser(userId) {
    await delay(200);
    const state = useDataStore.getState();
    const subscription = state.subscriptions.find((sub) => sub.userId === userId) || null;
    if (!subscription) return null;
    return { ...subscription, plan: getPlan(subscription.planId) };
  },

  async subscribe(userId, planId, billing) {
    await delay(800);
    const state = useDataStore.getState();
    const plan = getPlan(planId);
    if (!plan) throw new Error("Unknown subscription plan.");
    const existing = state.subscriptions.find((sub) => sub.userId === userId);
    const subscription = {
      id: existing?.id || generateSubscriptionId(),
      userId,
      planId,
      billing,
      status: "active",
      startedAt: new Date().toISOString(),
      renewsAt: nextRenewal(billing).toISOString(),
      amount: planPrice(plan, billing),
    };
    if (existing) {
      state.updateSubscription(existing.id, subscription);
    } else {
      state.addSubscription(subscription);
    }
    state.updateUser(userId, { subscriptionId: subscription.id });
    state.addPayment({
      id: `p-${Date.now().toString(36)}`,
      userId,
      reference: `HVHY-PAY-${Math.floor(1000000 + Math.random() * 8999999)}`,
      planId,
      amount: subscription.amount,
      billing,
      status: "successful",
      paidAt: new Date().toISOString(),
      channel: "Card",
    });
    state.addNotification({
      id: `n-${Date.now().toString(36)}`,
      userId,
      title: `${plan.name} plan activated`,
      message: `Your ${plan.name} subscription is active.`,
      category: "subscription",
      createdAt: new Date().toISOString(),
      read: false,
      actionUrl: "/dashboard/subscription",
    });
    return subscription;
  },

  async cancel(userId) {
    await delay(600);
    const state = useDataStore.getState();
    const existing = state.subscriptions.find((sub) => sub.userId === userId);
    if (!existing) return { ok: false };
    state.updateSubscription(existing.id, { status: "cancelled" });
    return { ok: true };
  },

  async renew(userId) {
    await delay(700);
    const state = useDataStore.getState();
    const existing = state.subscriptions.find((sub) => sub.userId === userId);
    if (!existing) return { ok: false };
    state.updateSubscription(existing.id, {
      status: "active",
      renewsAt: nextRenewal(existing.billing).toISOString(),
    });
    return { ok: true };
  },

  async listPayments(userId) {
    await delay(200);
    return useDataStore
      .getState()
      .payments.filter((payment) => payment.userId === userId)
      .sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));
  },
};

export { addDays };
