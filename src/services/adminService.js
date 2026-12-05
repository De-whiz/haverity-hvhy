import { useDataStore } from "@/store/dataStore";
import { getExpiryStatus } from "@/utils/expiry";
import { delay } from "./api";

function summary(documents) {
  return documents.reduce(
    (acc, document) => {
      const status = getExpiryStatus(document.expirationDate);
      if (status.key === "expired") acc.expired += 1;
      else if (status.key === "expiring") acc.expiring += 1;
      else acc.valid += 1;
      return acc;
    },
    { valid: 0, expiring: 0, expired: 0 }
  );
}

export const adminService = {
  async getOverview() {
    await delay(250);
    const state = useDataStore.getState();
    const documentStatus = summary(state.documents);
    const individual = state.users.filter((user) => user.accountType === "individual");
    const corporate = state.users.filter((user) => user.accountType === "corporate");
    const activeSubs = state.subscriptions.filter((sub) => sub.status === "active");
    const revenue = state.payments
      .filter((payment) => payment.status === "successful")
      .reduce((total, payment) => total + payment.amount, 0);
    return {
      totalUsers: state.users.length,
      individualAccounts: individual.length,
      corporateAccounts: corporate.length,
      totalVehicles: state.vehicles.length,
      totalDocuments: state.documents.length,
      ...documentStatus,
      activeSubscriptions: activeSubs.length,
      revenue,
      pendingVerification: state.documents.filter(
        (document) => document.verificationStatus === "pending"
      ).length,
    };
  },

  async setUserStatus(userId, status) {
    await delay(400);
    useDataStore.getState().updateUser(userId, { status });
    return { ok: true };
  },

  async verifyDocument(documentId, decision, note) {
    await delay(500);
    const state = useDataStore.getState();
    state.updateDocument(documentId, { verificationStatus: decision });
    const document = state.documents.find((item) => item.id === documentId);
    state.addVerificationHistory({
      id: `vh-${Date.now().toString(36)}`,
      documentId,
      decision,
      note: note || "",
      at: new Date().toISOString(),
    });
    if (document) {
      state.addNotification({
        id: `n-${Date.now().toString(36)}`,
        userId: document.ownerId,
        title:
          decision === "verified"
            ? "Document verified"
            : decision === "rejected"
              ? "Document rejected"
              : "Correction requested",
        message: `Your ${document.name} (${document.number}) was ${decision.replace("-", " ")}.`,
        category: "verification",
        vehicleId: document.vehicleId,
        documentId,
        createdAt: new Date().toISOString(),
        read: false,
        actionUrl: `/dashboard/documents/${documentId}`,
      });
    }
    return { ok: true };
  },
};
