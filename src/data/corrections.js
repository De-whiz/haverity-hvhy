export const CORRECTION_REQUESTS = [
  {
    id: "cr-001",
    vehicleId: "v-003",
    ownerId: "u-individual",
    field: "Colour",
    currentValue: "White",
    requestedValue: "Pearl White",
    reason: "Colour recorded incorrectly on registration.",
    status: "pending",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
  },
  {
    id: "cr-002",
    vehicleId: "v-008",
    ownerId: "u-corporate",
    field: "Model",
    currentValue: "Giga",
    requestedValue: "Giga Pro",
    reason: "Model trim listed incorrectly.",
    status: "approved",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 9).toISOString(),
  },
];

export function generateCorrectionId() {
  return `cr-${Math.random().toString(36).slice(2, 8)}`;
}
