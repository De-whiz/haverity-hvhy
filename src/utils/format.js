import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";

function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : new Date(value);
}

export function formatCurrency(amount, currency = "NGN") {
  if (amount == null || Number.isNaN(Number(amount))) return "—";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function formatNumber(value) {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return new Intl.NumberFormat("en-NG").format(Number(value));
}

export function formatDate(value, pattern = "dd MMM yyyy") {
  const date = toDate(value);
  if (!date || !isValid(date)) return "—";
  return format(date, pattern);
}

export function formatDateTime(value) {
  return formatDate(value, "dd MMM yyyy, HH:mm");
}

export function formatRelative(value) {
  const date = toDate(value);
  if (!date || !isValid(date)) return "—";
  return formatDistanceToNow(date, { addSuffix: true });
}

export function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function formatFileSize(bytes = 0) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const size = bytes / Math.pow(1024, index);
  return `${size.toFixed(size >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

export function titleCase(value = "") {
  return value
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function maskNumber(value = "", visible = 4) {
  if (!value) return "—";
  if (value.length <= visible) return value;
  return `${"•".repeat(Math.max(value.length - visible, 0))}${value.slice(-visible)}`;
}
