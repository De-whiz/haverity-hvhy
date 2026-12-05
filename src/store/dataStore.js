import { create } from "zustand";
import { persist } from "zustand/middleware";
import { buildSeed } from "@/data";

const seed = buildSeed();

export const useDataStore = create(
  persist(
    (set) => ({
      ...seed,

      resetAll: () => set(buildSeed()),

      addUser: (user) => set((state) => ({ users: [user, ...state.users] })),
      updateUser: (id, patch) =>
        set((state) => ({
          users: state.users.map((user) => (user.id === id ? { ...user, ...patch } : user)),
        })),

      addVehicle: (vehicle) => set((state) => ({ vehicles: [vehicle, ...state.vehicles] })),
      updateVehicle: (id, patch) =>
        set((state) => ({
          vehicles: state.vehicles.map((vehicle) =>
            vehicle.id === id ? { ...vehicle, ...patch } : vehicle
          ),
        })),

      addDocument: (document) => set((state) => ({ documents: [document, ...state.documents] })),
      updateDocument: (id, patch) =>
        set((state) => ({
          documents: state.documents.map((document) =>
            document.id === id ? { ...document, ...patch } : document
          ),
        })),

      addNotification: (notification) =>
        set((state) => ({ notifications: [notification, ...state.notifications] })),
      updateNotification: (id, patch) =>
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.id === id ? { ...notification, ...patch } : notification
          ),
        })),
      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.id === id ? { ...notification, read: true } : notification
          ),
        })),
      markAllNotificationsRead: (userId) =>
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.userId === userId ? { ...notification, read: true } : notification
          ),
        })),
      deleteNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((notification) => notification.id !== id),
        })),

      addSubscription: (subscription) =>
        set((state) => ({ subscriptions: [subscription, ...state.subscriptions] })),
      updateSubscription: (id, patch) =>
        set((state) => ({
          subscriptions: state.subscriptions.map((subscription) =>
            subscription.id === id ? { ...subscription, ...patch } : subscription
          ),
        })),

      addPayment: (payment) => set((state) => ({ payments: [payment, ...state.payments] })),

      addMaintenance: (record) =>
        set((state) => ({ maintenance: [record, ...state.maintenance] })),
      updateMaintenance: (id, patch) =>
        set((state) => ({
          maintenance: state.maintenance.map((record) =>
            record.id === id ? { ...record, ...patch } : record
          ),
        })),
      deleteMaintenance: (id) =>
        set((state) => ({ maintenance: state.maintenance.filter((record) => record.id !== id) })),

      addEmployee: (employee) => set((state) => ({ employees: [employee, ...state.employees] })),
      updateEmployee: (id, patch) =>
        set((state) => ({
          employees: state.employees.map((employee) =>
            employee.id === id ? { ...employee, ...patch } : employee
          ),
        })),
      removeEmployee: (id) =>
        set((state) => ({ employees: state.employees.filter((employee) => employee.id !== id) })),

      addActivity: (item) => set((state) => ({ activity: [item, ...state.activity].slice(0, 60) })),

      addCorrection: (request) =>
        set((state) => ({ corrections: [request, ...state.corrections] })),
      updateCorrection: (id, patch) =>
        set((state) => ({
          corrections: state.corrections.map((request) =>
            request.id === id ? { ...request, ...patch } : request
          ),
        })),

      addVerificationHistory: (entry) =>
        set((state) => ({ verificationHistory: [entry, ...state.verificationHistory] })),
    }),
    {
      name: "hvhy-data",
      version: 1,
    }
  )
);

export function getData() {
  return useDataStore.getState();
}
