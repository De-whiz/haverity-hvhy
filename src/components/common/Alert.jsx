import { cn } from "@/utils/cn";

const VARIANTS = {
  info: "border-primary/20 bg-primary/5 text-navy",
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/40 bg-warning/10 text-[#8a5a00]",
  danger: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function Alert({ variant = "info", className, children, ...props }) {
  return (
    <div
      role="alert"
      className={cn("rounded-lg border px-3.5 py-2.5 text-sm", VARIANTS[variant] || VARIANTS.info, className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function AlertTitle({ className, children, ...props }) {
  return <p className={cn("font-semibold", className)} {...props}>{children}</p>;
}

export function AlertDescription({ className, children, ...props }) {
  return <div className={cn("text-sm", className)} {...props}>{children}</div>;
}
