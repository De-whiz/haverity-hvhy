import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NotificationBell } from "./NotificationBell";
import { UserMenu } from "./UserMenu";
import { MobileNav } from "./Sidebar";
import { ROLE_META } from "@/constants/navigation";
import { useAuthStore } from "@/store/authStore";

export function Topbar({ variant = "user" }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const meta = ROLE_META[variant];

  function handleSearch(event) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    if (variant === "admin") navigate(`/admin/documents?q=${encodeURIComponent(trimmed)}`);
    else navigate(`${meta.base}/documents?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <>
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6">
        <Button
          variant="outline"
          size="icon"
          className="lg:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="hidden min-w-0 sm:block">
          <p className="text-xs text-muted-foreground">Welcome back,</p>
          <p className="truncate text-sm font-semibold text-navy">{user?.fullName || "User"}</p>
        </div>

        <form onSubmit={handleSearch} className="ml-auto hidden w-full max-w-xs md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search vehicles, documents…"
              className="h-9 pl-9"
              aria-label="Search vehicles and documents"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <NotificationBell variant={variant} />
          <UserMenu variant={variant} />
        </div>
      </header>
      <MobileNav variant={variant} open={mobileOpen} onOpenChange={setMobileOpen} />
    </>
  );
}
