import { useDataStore } from "@/store/dataStore";
import { delay } from "./api";

export const paymentService = {
  async list(userId) {
    await delay(200);
    return useDataStore
      .getState()
      .payments.filter((payment) => payment.userId === userId)
      .sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));
  },

  async listAll() {
    await delay(200);
    return [...useDataStore.getState().payments].sort(
      (a, b) => new Date(b.paidAt) - new Date(a.paidAt)
    );
  },

  /**
   * Payment initialisation. No card details are collected here; this returns the
   * data required to complete payment with our payment provider.
   */
  async initializePayment({ userId, planId, billing, amount }) {
    await delay(600);
    return {
      provider: "Card",
      reference: `HVHY-PAY-${Math.floor(1000000 + Math.random() * 8999999)}`,
      authorizationUrl: null,
      userId,
      planId,
      billing,
      amount,
    };
  },
};
