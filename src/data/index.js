import { USERS } from "./users";
import { VEHICLES } from "./vehicles";
import { DOCUMENTS } from "./documents";
import { NOTIFICATIONS } from "./notifications";
import { SUBSCRIPTIONS } from "./subscriptions";
import { PAYMENTS } from "./payments";
import { MAINTENANCE } from "./maintenance";
import { EMPLOYEES } from "./employees";
import { ACTIVITY } from "./activity";
import { CORRECTION_REQUESTS } from "./corrections";

export function buildSeed() {
  return {
    users: structuredClone(USERS),
    vehicles: structuredClone(VEHICLES),
    documents: structuredClone(DOCUMENTS),
    notifications: structuredClone(NOTIFICATIONS),
    subscriptions: structuredClone(SUBSCRIPTIONS),
    payments: structuredClone(PAYMENTS),
    maintenance: structuredClone(MAINTENANCE),
    employees: structuredClone(EMPLOYEES),
    activity: structuredClone(ACTIVITY),
    corrections: structuredClone(CORRECTION_REQUESTS),
    verificationHistory: [],
  };
}

export {
  USERS,
  VEHICLES,
  DOCUMENTS,
  NOTIFICATIONS,
  SUBSCRIPTIONS,
  PAYMENTS,
  MAINTENANCE,
  EMPLOYEES,
  ACTIVITY,
  CORRECTION_REQUESTS,
};
