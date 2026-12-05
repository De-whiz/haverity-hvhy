import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";

const LOGO_SRC = "/images/logo.png";

export function LogoMark({ className, onDark = false }) {
  return (
    <img
      src={LOGO_SRC}
      alt="Haverity HVHY"
      className={cn("w-auto object-contain", onDark && "brightness-0 invert", className)}
    />
  );
}

export function Logo({ compact = false, className, to = "/", onDark = false }) {
  return (
    <Link
      to={to}
      className={cn("inline-flex items-center focus-visible:rounded-md", className)}
      aria-label="Haverity HVHY home"
    >
      <img
        src={LOGO_SRC}
        alt="Haverity HVHY"
        className={cn(
          compact ? "h-auto w-16 object-contain" : "h-9 w-auto max-w-full object-contain",
          onDark && "brightness-0 invert"
        )}
      />
    </Link>
  );
}
