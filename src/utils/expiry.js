import { differenceInCalendarDays, isValid, parseISO } from "date-fns";

export const DEFAULT_THRESHOLDS = {
  expiringSoonDays: 30,
  intervals: [30, 14, 7, 3, 0],
};

export const EXPIRY_BUCKETS = [
  { key: "30", label: "Within 30 days", days: 30, tone: "warning" },
  { key: "14", label: "Within 14 days", days: 14, tone: "warning" },
  { key: "7", label: "Within 7 days", days: 7, tone: "danger" },
  { key: "3", label: "Within 3 days", days: 3, tone: "danger" },
  { key: "expired", label: "Expired", days: -1, tone: "danger" },
];

function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : parseISO(value);
  return isValid(date) ? date : null;
}

export function daysRemaining(expirationDate, now = new Date()) {
  const expiry = toDate(expirationDate);
  if (!expiry) return null;
  return differenceInCalendarDays(expiry, now);
}

/**
 * Configurable expiration status.
 * Valid: more than `expiringSoonDays` remaining.
 * Expiring: between 0 and `expiringSoonDays` remaining.
 * Expired: expiration date has passed.
 */
export function getExpiryStatus(expirationDate, thresholds = DEFAULT_THRESHOLDS, now = new Date()) {
  const days = daysRemaining(expirationDate, now);
  const soonDays = thresholds?.expiringSoonDays ?? 30;
  if (days == null) {
    return { key: "unknown", label: "Unknown", days: null, tone: "muted" };
  }
  if (days < 0) {
    return { key: "expired", label: "Expired", days, tone: "danger" };
  }
  if (days <= soonDays) {
    return { key: "expiring", label: "Expiring Soon", days, tone: "warning" };
  }
  return { key: "valid", label: "Valid", days, tone: "success" };
}

export function getExpiryBucket(days) {
  if (days == null) return null;
  if (days < 0) return "expired";
  if (days <= 3) return "3";
  if (days <= 7) return "7";
  if (days <= 14) return "14";
  if (days <= 30) return "30";
  return null;
}

export function expiryTone(days) {
  if (days == null) return "muted";
  if (days < 0) return "danger";
  if (days <= 30) return "warning";
  return "success";
}

export function daysLabel(days) {
  if (days == null) return "No expiration date";
  if (days < 0) {
    const abs = Math.abs(days);
    return `${abs} day${abs === 1 ? "" : "s"} overdue`;
  }
  if (days === 0) return "Expires today";
  return `${days} day${days === 1 ? "" : "s"} remaining`;
}

export function isWithinDays(expirationDate, withinDays, now = new Date()) {
  const days = daysRemaining(expirationDate, now);
  return days != null && days >= 0 && days <= withinDays;
}
