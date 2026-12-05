import { Link, Outlet } from "react-router-dom";
import { BellRing, CalendarClock, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/common/Logo";

const POINTS = [
  { icon: CalendarClock, title: "Expiry-first dashboard", text: "See every document ranked by how soon it expires." },
  { icon: BellRing, title: "Advance reminders", text: "30, 14, 7 and 3-day reminders before anything lapses." },
  { icon: ShieldCheck, title: "Stay compliant", text: "Avoid fines and penalties from forgotten renewals." },
];

export function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-navy p-10 text-white lg:flex">
        <div className="absolute inset-0 hero-grid opacity-30" />
        <div className="relative">
          <Logo onDark to="/" />
        </div>
        <div className="relative max-w-md">
          <h2 className="font-display text-3xl font-bold leading-tight text-white">
            Stay ahead of every vehicle document expiry.
          </h2>
          <p className="mt-3 text-sm text-white/70">
            Manage vehicles, monitor document validity and receive timely reminders with
            Haverity HVHY.
          </p>
          <ul className="mt-8 space-y-5">
            {POINTS.map((point) => (
              <li key={point.title} className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                  <point.icon className="h-5 w-5 text-emerald-300" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{point.title}</p>
                  <p className="text-xs text-white/60">{point.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-white/50">
          © {new Date().getFullYear()} Haverity HVHY.
        </p>
      </div>
      <div className="flex flex-col">
        <div className="flex items-center justify-between p-6 lg:hidden">
          <Logo to="/" />
          <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-accent">
            Back to site
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
