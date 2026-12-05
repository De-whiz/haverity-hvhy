import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/common/Logo";
import { useAuthStore } from "@/store/authStore";
import { dashboardPathForRole } from "@/utils/routes";

export default function NotFoundPage() {
  const user = useAuthStore((state) => state.user);
  const target = user ? dashboardPathForRole(user.role) : "/";

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg text-center">
        <LogoMark className="mx-auto h-12 w-auto" />
        <p className="mt-6 font-display text-6xl font-extrabold tracking-tight text-navy/15">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-navy">This page has moved off the road</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          The page you are looking for does not exist or may have been moved. Check the address or head back to familiar ground.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="accent">
            <Link to={target}><ArrowLeft className="h-4 w-4" /> {user ? "Back to dashboard" : "Back to home"}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/contact"><Compass className="h-4 w-4" /> Contact support</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
