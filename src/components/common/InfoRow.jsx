import { cn } from "@/utils/cn";

export function InfoRow({ label, value, className, children }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 py-2.5", className)}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-right text-sm font-medium text-navy">{children || value || "—"}</span>
    </div>
  );
}
