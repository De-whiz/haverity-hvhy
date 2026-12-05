import { subDays } from "date-fns";

const iso = (d) => d.toISOString();

export const EMPLOYEES = [
  { id: "e-001", companyOwnerId: "u-corporate", name: "Tunde Balogun", email: "tunde.balogun@northbridgelogistics.test", role: "Admin", status: "active", addedAt: iso(subDays(new Date(), 320)) },
  { id: "e-002", companyOwnerId: "u-corporate", name: "Ngozi Uche", email: "ngozi.uche@northbridgelogistics.test", role: "Fleet Manager", status: "active", addedAt: iso(subDays(new Date(), 200)) },
  { id: "e-003", companyOwnerId: "u-corporate", name: "Emeka Duru", email: "emeka.duru@northbridgelogistics.test", role: "Viewer", status: "active", addedAt: iso(subDays(new Date(), 120)) },
  { id: "e-004", companyOwnerId: "u-corporate", name: "Fatima Sani", email: "fatima.sani@northbridgelogistics.test", role: "Fleet Manager", status: "invited", addedAt: iso(subDays(new Date(), 3)) },
  { id: "e-005", companyOwnerId: "u-corp-2", name: "Chiamaka Obi", email: "chiamaka.obi@zenithfacilities.test", role: "Admin", status: "active", addedAt: iso(subDays(new Date(), 260)) },
  { id: "e-006", companyOwnerId: "u-corp-2", name: "David Akpan", email: "david.akpan@zenithfacilities.test", role: "Viewer", status: "suspended", addedAt: iso(subDays(new Date(), 90)) },
];

export function generateEmployeeId() {
  return `e-${Math.random().toString(36).slice(2, 8)}`;
}
