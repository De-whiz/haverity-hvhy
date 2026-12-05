import { useNavigate } from "react-router-dom";
import { CreditCard, HelpCircle, LogOut, Settings, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/store/authStore";
import { initials } from "@/utils/format";
import { ROLE_META } from "@/constants/navigation";

export function UserMenu({ variant = "user" }) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const base = ROLE_META[variant].base;

  if (!user) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full p-0.5 pr-2 transition-colors hover:bg-muted"
          aria-label="Open user menu"
        >
          <Avatar className="h-9 w-9">
            <AvatarFallback>{initials(user.fullName)}</AvatarFallback>
          </Avatar>
          <span className="hidden text-left sm:block">
            <span className="block max-w-[140px] truncate text-xs font-semibold text-navy">{user.fullName}</span>
            <span className="block text-[11px] text-muted-foreground">{ROLE_META[variant].label}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>
          <p className="text-sm font-semibold text-navy">{user.fullName}</p>
          <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate(`${base}/settings`)}>
          <UserIcon /> Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate(`${base}/settings`)}>
          <Settings /> Settings
        </DropdownMenuItem>
        {variant !== "admin" && (
          <DropdownMenuItem onClick={() => navigate(`${base}/subscription`)}>
            <CreditCard /> Subscription
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => navigate(variant === "user" ? "/dashboard/help" : `${base}/settings`)}>
          <HelpCircle /> Help & Support
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={() => {
            logout();
            toast.success("You have been logged out.");
            navigate("/login");
          }}
        >
          <LogOut /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
