import { subHours, subDays } from "date-fns";

const iso = (d) => d.toISOString();

export const ACTIVITY = [
  { id: "a-001", userId: "u-individual", description: "Viewed roadworthiness document for LSD-482-KJ", type: "document", createdAt: iso(subHours(new Date(), 2)) },
  { id: "a-002", userId: "u-individual", description: "Uploaded insurance renewal for ABC-119-LG", type: "document", createdAt: iso(subDays(new Date(), 1)) },
  { id: "a-003", userId: "u-individual", description: "Registered vehicle KJA-770-XA", type: "vehicle", createdAt: iso(subDays(new Date(), 8)) },
  { id: "a-004", userId: "u-individual", description: "Updated notification preferences", type: "settings", createdAt: iso(subDays(new Date(), 10)) },
  { id: "a-005", userId: "u-individual", description: "Renewed Professional subscription", type: "subscription", createdAt: iso(subDays(new Date(), 12)) },
  { id: "a-006", userId: "u-corporate", description: "Added fleet vehicle NBL-305-AE", type: "vehicle", createdAt: iso(subDays(new Date(), 12)) },
  { id: "a-007", userId: "u-corporate", description: "Invited Fatima Sani as Fleet Manager", type: "employee", createdAt: iso(subDays(new Date(), 3)) },
  { id: "a-008", userId: "u-corporate", description: "Reviewed expiring fleet documents", type: "document", createdAt: iso(subHours(new Date(), 5)) },
  { id: "a-009", userId: "u-corporate", description: "Updated company billing information", type: "settings", createdAt: iso(subDays(new Date(), 16)) },
  { id: "a-010", userId: "u-corporate", description: "Added maintenance reminder for NBL-301-AA", type: "maintenance", createdAt: iso(subDays(new Date(), 4)) },
];

export function generateActivityId() {
  return `a-${Math.random().toString(36).slice(2, 8)}`;
}
