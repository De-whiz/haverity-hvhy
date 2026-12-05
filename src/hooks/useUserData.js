import { useMemo } from "react";
import { useDataStore } from "@/store/dataStore";
import { useSettingsStore } from "@/store/settingsStore";
import { getExpiryStatus } from "@/utils/expiry";
import { getPlan } from "@/constants/plans";

/**
 * Central read hook that scopes all entities to the signed-in owner and
 * attaches computed expiry metadata. Keeping derivations here means UI pages
 * stay presentational and will work unchanged against a real API later.
 */
export function useUserData(userId) {
  const vehicles = useDataStore((state) => state.vehicles);
  const documents = useDataStore((state) => state.documents);
  const notifications = useDataStore((state) => state.notifications);
  const subscriptions = useDataStore((state) => state.subscriptions);
  const payments = useDataStore((state) => state.payments);
  const maintenance = useDataStore((state) => state.maintenance);
  const employees = useDataStore((state) => state.employees);
  const activity = useDataStore((state) => state.activity);
  const corrections = useDataStore((state) => state.corrections);
  const thresholds = useSettingsStore((state) => state.thresholds);

  return useMemo(() => {
    const myVehicles = vehicles.filter((vehicle) => vehicle.ownerId === userId);
    const myDocuments = documents
      .filter((document) => document.ownerId === userId)
      .map((document) => ({
        ...document,
        expiry: getExpiryStatus(document.expirationDate, thresholds),
      }));
    const myNotifications = notifications
      .filter((notification) => notification.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const subscription = subscriptions.find((sub) => sub.userId === userId) || null;
    const plan = subscription ? getPlan(subscription.planId) : null;

    const statusCounts = myDocuments.reduce(
      (acc, document) => {
        acc[document.expiry.key] = (acc[document.expiry.key] || 0) + 1;
        return acc;
      },
      { valid: 0, expiring: 0, expired: 0, unknown: 0 }
    );

    const vehicleStatus = myVehicles.map((vehicle) => {
      const docs = myDocuments.filter((document) => document.vehicleId === vehicle.id);
      const expired = docs.filter((document) => document.expiry.key === "expired").length;
      const expiring = docs.filter((document) => document.expiry.key === "expiring").length;
      let overall = "valid";
      if (expired > 0) overall = "expired";
      else if (expiring > 0) overall = "expiring";
      else if (docs.length === 0) overall = "missing";
      return { ...vehicle, documentCount: docs.length, expired, expiring, overall };
    });

    return {
      vehicles: myVehicles,
      vehicleStatus,
      documents: myDocuments,
      notifications: myNotifications,
      unreadCount: myNotifications.filter((notification) => !notification.read).length,
      subscription,
      plan,
      payments: payments
        .filter((payment) => payment.userId === userId)
        .sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt)),
      maintenance: maintenance.filter((record) => record.ownerId === userId),
      employees: employees.filter((employee) => employee.companyOwnerId === userId),
      activity: activity
        .filter((item) => item.userId === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      corrections: corrections.filter((request) => request.ownerId === userId),
      statusCounts,
    };
  }, [
    userId,
    vehicles,
    documents,
    notifications,
    subscriptions,
    payments,
    maintenance,
    employees,
    activity,
    corrections,
    thresholds,
  ]);
}

export function useVehicleDocuments(vehicleId) {
  const documents = useDataStore((state) => state.documents);
  const thresholds = useSettingsStore((state) => state.thresholds);
  return useMemo(
    () =>
      documents
        .filter((document) => document.vehicleId === vehicleId)
        .map((document) => ({ ...document, expiry: getExpiryStatus(document.expirationDate, thresholds) })),
    [documents, vehicleId, thresholds]
  );
}
