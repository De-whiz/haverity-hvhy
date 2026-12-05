import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils/cn";

const MAP = {
  // expiry
  valid: { label: "Valid", variant: "success" },
  expiring: { label: "Expiring Soon", variant: "warning" },
  expired: { label: "Expired", variant: "danger" },
  unknown: { label: "No Expiry", variant: "muted" },
  missing: { label: "No Documents", variant: "muted" },
  // verification
  verified: { label: "Verified", variant: "success" },
  pending: { label: "Pending Verification", variant: "warning" },
  rejected: { label: "Rejected", variant: "danger" },
  "correction-requested": { label: "Correction Requested", variant: "warning" },
  // subscription / payment
  active: { label: "Active", variant: "success" },
  cancelled: { label: "Cancelled", variant: "muted" },
  trialing: { label: "Trialing", variant: "info" },
  successful: { label: "Successful", variant: "success" },
  failed: { label: "Failed", variant: "danger" },
  // employee / user
  invited: { label: "Invited", variant: "info" },
  suspended: { label: "Suspended", variant: "danger" },
  // maintenance
  upcoming: { label: "Upcoming", variant: "info" },
  due: { label: "Due", variant: "warning" },
  overdue: { label: "Overdue", variant: "danger" },
  completed: { label: "Completed", variant: "success" },
  // corrections
  approved: { label: "Approved", variant: "success" },
  // misc
  read: { label: "Read", variant: "muted" },
  unread: { label: "Unread", variant: "info" },
};

export function StatusBadge({ status, label, className, dot = true }) {
  const meta = MAP[status] || { label: label || status || "Unknown", variant: "muted" };
  return (
    <Badge variant={meta.variant} className={cn("capitalize", className)}>
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full", {
            "bg-success": meta.variant === "success",
            "bg-warning": meta.variant === "warning",
            "bg-destructive": meta.variant === "danger",
            "bg-primary": meta.variant === "info",
            "bg-muted-foreground": meta.variant === "muted",
          })}
        />
      )}
      {label || meta.label}
    </Badge>
  );
}

export { MAP as STATUS_MAP };
