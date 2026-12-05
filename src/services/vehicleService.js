import { useDataStore } from "@/store/dataStore";
import { generateVehicleId } from "@/data/vehicles";
import { delay } from "./api";

export const vehicleService = {
  async list(ownerId) {
    await delay(250);
    return useDataStore.getState().vehicles.filter((vehicle) => vehicle.ownerId === ownerId);
  },

  async getById(id) {
    await delay(150);
    return useDataStore.getState().vehicles.find((vehicle) => vehicle.id === id) || null;
  },

  async create(payload) {
    await delay(650);
    const vehicle = {
      ...payload,
      id: generateVehicleId(),
      createdAt: new Date().toISOString(),
    };
    const state = useDataStore.getState();
    state.addVehicle(vehicle);
    state.addActivity({
      id: `a-${Date.now().toString(36)}`,
      userId: vehicle.ownerId,
      description: `Registered vehicle ${vehicle.registrationNumber}`,
      type: "vehicle",
      createdAt: new Date().toISOString(),
    });
    return vehicle;
  },

  async submitCorrection(payload) {
    await delay(500);
    useDataStore.getState().addCorrection({
      ...payload,
      id: `cr-${Date.now().toString(36)}`,
      status: "pending",
      createdAt: new Date().toISOString(),
    });
    return { ok: true };
  },
};
