import { useDataStore } from "@/store/dataStore";
import { generateMaintenanceId } from "@/data/maintenance";
import { delay } from "./api";

export const maintenanceService = {
  async list(ownerId) {
    await delay(200);
    return useDataStore.getState().maintenance.filter((record) => record.ownerId === ownerId);
  },

  async create(payload) {
    await delay(500);
    const record = {
      ...payload,
      id: generateMaintenanceId(),
      status: payload.status || "upcoming",
    };
    useDataStore.getState().addMaintenance(record);
    return record;
  },

  async update(id, patch) {
    await delay(350);
    useDataStore.getState().updateMaintenance(id, patch);
    return { ok: true };
  },

  async complete(id) {
    await delay(350);
    useDataStore.getState().updateMaintenance(id, {
      status: "completed",
      completedDate: new Date().toISOString(),
    });
    return { ok: true };
  },

  async remove(id) {
    await delay(300);
    useDataStore.getState().deleteMaintenance(id);
    return { ok: true };
  },
};
