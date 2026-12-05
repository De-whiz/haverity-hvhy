import { addDays } from "date-fns";

const iso = (d) => d.toISOString();

export const MAINTENANCE = [
  { id: "m-001", vehicleId: "v-001", ownerId: "u-individual", type: "engine-oil", title: "Engine oil change", dueDate: iso(addDays(new Date(), 6)), status: "upcoming", notes: "Use 5W-30 synthetic oil.", mileage: 86400 },
  { id: "m-002", vehicleId: "v-001", ownerId: "u-individual", type: "tyre", title: "Tyre inspection", dueDate: iso(addDays(new Date(), -3)), status: "overdue", notes: "Check tread depth and alignment.", mileage: 87000 },
  { id: "m-003", vehicleId: "v-001", ownerId: "u-individual", type: "servicing", title: "General servicing", dueDate: iso(addDays(new Date(), -45)), completedDate: iso(addDays(new Date(), -45)), status: "completed", mileage: 85100 },
  { id: "m-004", vehicleId: "v-003", ownerId: "u-individual", type: "brake", title: "Brake inspection", dueDate: iso(addDays(new Date(), 2)), status: "due", notes: "Front pads may need replacement.", mileage: 132400 },
  { id: "m-005", vehicleId: "v-003", ownerId: "u-individual", type: "battery", title: "Battery maintenance", dueDate: iso(addDays(new Date(), 24)), status: "upcoming", mileage: 132900 },
  { id: "m-006", vehicleId: "v-004", ownerId: "u-corporate", type: "engine-oil", title: "Fleet oil change", dueDate: iso(addDays(new Date(), 4)), status: "upcoming", mileage: 154300 },
  { id: "m-007", vehicleId: "v-005", ownerId: "u-corporate", type: "tyre", title: "Tyre rotation", dueDate: iso(addDays(new Date(), -1)), status: "overdue", mileage: 98200 },
  { id: "m-008", vehicleId: "v-006", ownerId: "u-corporate", type: "servicing", title: "Heavy vehicle servicing", dueDate: iso(addDays(new Date(), 12)), status: "upcoming", mileage: 210500 },
  { id: "m-009", vehicleId: "v-006", ownerId: "u-corporate", type: "brake", title: "Air brake inspection", dueDate: iso(addDays(new Date(), -20)), completedDate: iso(addDays(new Date(), -20)), status: "completed", mileage: 208900 },
  { id: "m-010", vehicleId: "v-009", ownerId: "u-ind-2", type: "battery", title: "Battery check", dueDate: iso(addDays(new Date(), 30)), status: "upcoming", mileage: 72100 },
  { id: "m-011", vehicleId: "v-012", ownerId: "u-corp-2", type: "engine-oil", title: "Engine oil change", dueDate: iso(addDays(new Date(), 9)), status: "upcoming", mileage: 44300 },
];

export function generateMaintenanceId() {
  return `m-${Math.random().toString(36).slice(2, 8)}`;
}

export const MAINTENANCE_TYPES = [
  { key: "engine-oil", label: "Engine Oil Change" },
  { key: "tyre", label: "Tyre Inspection" },
  { key: "brake", label: "Brake Inspection" },
  { key: "battery", label: "Battery Maintenance" },
  { key: "servicing", label: "General Servicing" },
];
