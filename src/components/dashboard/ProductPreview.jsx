import {
  AlertTriangle,
  BellRing,
  CalendarClock,
  Car,
  CheckCircle2,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { LogoMark } from "@/components/common/Logo";

const EXPIRIES = [
  { reg: "LSD-482-KJ", doc: "Roadworthiness", days: 5, status: "warning" },
  { reg: "ABC-119-LG", doc: "Insurance", days: 21, status: "warning" },
  { reg: "LSD-482-KJ", doc: "Vehicle Licence", days: 122, status: "success" },
  { reg: "KJA-770-XA", doc: "Hackney Permit", days: -3, status: "danger" },
];

const TONE = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-[#8a5a00]",
  danger: "bg-destructive/10 text-destructive",
};

export function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="surface-card overflow-hidden shadow-lift">
        <div className="flex items-center justify-between border-b bg-white px-4 py-3">
          <LogoMark className="h-6 w-auto" />
          <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-semibold text-accent">
            Document overview
          </span>
        </div>
        <div className="bg-offwhite p-4">
          <div className="grid grid-cols-3 gap-2.5">
            <MiniStat icon={Car} value="3" label="Vehicles" tone="text-primary" />
            <MiniStat icon={BellRing} value="5" label="Expiring" tone="text-[#8a5a00]" />
            <MiniStat icon={CheckCircle2} value="9" label="Valid" tone="text-success" />
          </div>
          <div className="mt-3 rounded-lg border border-border bg-white p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold text-navy">Upcoming expiries</p>
              <CalendarClock className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <ul className="space-y-2">
              {EXPIRIES.map((item) => (
                <li key={`${item.reg}-${item.doc}`} className="flex items-center gap-2.5">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-md ${TONE[item.status]}`}>
                    {item.status === "success" ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-navy">{item.doc}</p>
                    <p className="text-[10px] text-muted-foreground">{item.reg}</p>
                  </div>
                  <span className={`shrink-0 text-[10px] font-semibold ${TONE[item.status].split(" ")[1]}`}>
                    {item.days < 0 ? `${Math.abs(item.days)}d overdue` : `${item.days}d left`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="absolute -left-4 -top-4 hidden w-44 rounded-xl border border-border bg-white p-3 shadow-lift sm:block">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-warning/15 text-[#8a5a00]">
            <BellRing className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-semibold text-navy">Reminder sent</p>
            <p className="text-[10px] text-muted-foreground">30 days before expiry</p>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -right-3 hidden w-48 rounded-xl border border-border bg-white p-3 shadow-lift sm:block">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11px] font-semibold text-navy">Toyota Corolla</p>
              <p className="text-[10px] text-muted-foreground">LSD-482-KJ</p>
            </div>
          </div>
          <span className="rounded-full bg-success/10 px-1.5 py-0.5 text-[9px] font-semibold text-success">Valid</span>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <FileText className="h-3 w-3" /> 4 documents tracked
        </div>
      </div>
    </div>
  );
}

function MiniStat({ icon: Icon, value, label, tone }) {
  return (
    <div className="rounded-lg border border-border bg-white p-2.5">
      <Icon className={`h-3.5 w-3.5 ${tone}`} />
      <p className="mt-1 text-base font-bold leading-none text-navy">{value}</p>
      <p className="mt-0.5 text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}
