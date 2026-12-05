import { useDataStore } from "@/store/dataStore";
import { generateNotificationId } from "@/data/notifications";
import { delay } from "./api";

export const notificationService = {
  async list(userId) {
    await delay(200);
    return useDataStore
      .getState()
      .notifications.filter((notification) => notification.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async create(payload) {
    await delay(250);
    const notification = {
      id: generateNotificationId(),
      createdAt: new Date().toISOString(),
      read: false,
      ...payload,
    };
    useDataStore.getState().addNotification(notification);
    return notification;
  },

  async markRead(id) {
    useDataStore.getState().markNotificationRead(id);
    return { ok: true };
  },

  async markAllRead(userId) {
    useDataStore.getState().markAllNotificationsRead(userId);
    return { ok: true };
  },

  async remove(id) {
    useDataStore.getState().deleteNotification(id);
    return { ok: true };
  },

  async updatePreferences(userId, prefs) {
    await delay(400);
    useDataStore.getState().updateUser(userId, { notificationPrefs: prefs });
    return { ok: true };
  },
};
