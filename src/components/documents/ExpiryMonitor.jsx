import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, FileText, List } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/common/EmptyState";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useUserData } from "@/hooks/useUserData";
import { EXPIRY_BUCKETS, daysLabel, getExpiryBucket } from "@/utils/expiry";
import { formatDate } from "@/utils/format";
import { cn } from "@/utils/cn";

const TONES = {
  danger: { dot: "bg-destructive", card: "border-destructive/30 bg-destructive/5", text: "text-destructive" },
  warning: { dot: "bg-warning", card: "border-warning/40 bg-warning/5", text: "text-[#8a5a00]" },
  success: { dot: "bg-success", card: "border-success/30 bg-success/5", text: "text-success" },
  muted: { dot: "bg-muted-foreground", card: "border-border bg-muted/30", text: "text-muted-foreground" },
};

export function ExpiryMonitor({ ownerId, basePath }) {
  const { documents, vehicles } = useUserData(ownerId);
  const [view, setView] = useState("list");
  const [statusFilter, setStatusFilter] = useState("all");
  const [month, setMonth] = useState(startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState(null);

  const vehicleMap = useMemo(
    () => Object.fromEntries(vehicles.map((vehicle) => [vehicle.id, vehicle])),
    [vehicles]
  );

  const bucketCounts = useMemo(() => {
    const counts = { "30": 0, "14": 0, "7": 0, "3": 0, expired: 0 };
    documents.forEach((document) => {
      const bucket = getExpiryBucket(document.expiry.days);
      if (bucket) counts[bucket] += 1;
    });
    return counts;
  }, [documents]);

  const filtered = useMemo(() => {
    return documents
      .filter((document) => statusFilter === "all" || document.expiry.key === statusFilter)
      .sort((a, b) => (a.expiry.days ?? 0) - (b.expiry.days ?? 0));
  }, [documents, statusFilter]);

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [month]);

  const docsByDay = useMemo(() => {
    const map = {};
    documents.forEach((document) => {
      if (!document.expirationDate) return;
      const key = format(new Date(document.expirationDate), "yyyy-MM-dd");
      if (!map[key]) map[key] = [];
      map[key].push(document);
    });
    return map;
  }, [documents]);

  const selectedDocs = selectedDay ? docsByDay[format(selectedDay, "yyyy-MM-dd")] || [] : [];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {EXPIRY_BUCKETS.map((bucket) => {
          const tone = TONES[bucket.tone] || TONES.muted;
          return (
            <Card key={bucket.key} className={cn("border", tone.card)}>
              <CardContent className="p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{bucket.label}</p>
                <p className={cn("mt-1 font-display text-2xl font-bold", tone.text)}>{bucketCounts[bucket.key] || 0}</p>
                <p className="text-xs text-muted-foreground">
                  {bucket.key === "expired" ? "Needs immediate action" : "Documents in window"}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
          <div>
            <CardTitle>Expiry monitor</CardTitle>
            <CardDescription>Track documents approaching expiry in a list or calendar.</CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40" aria-label="Filter by status"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All documents</SelectItem>
                <SelectItem value="valid">Valid</SelectItem>
                <SelectItem value="expiring">Expiring Soon</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
            <Tabs value={view} onValueChange={setView}>
              <TabsList>
                <TabsTrigger value="list"><List className="mr-1 h-4 w-4" /> List</TabsTrigger>
                <TabsTrigger value="calendar"><CalendarDays className="mr-1 h-4 w-4" /> Calendar</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Nothing to monitor yet"
              description="Add vehicle documents to see expiry reminders and calendar entries here."
              action={<Button asChild variant="accent"><Link to={basePath}>Go to documents</Link></Button>}
            />
          ) : view === "list" ? (
            <ul className="divide-y divide-border">
              {filtered.map((document) => {
                const vehicle = vehicleMap[document.vehicleId];
                const days = document.expiry.days;
                const tone = TONES[document.expiry.tone] || TONES.muted;
                return (
                  <li key={document.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <Link to={`${basePath}/${document.id}`} className="group flex min-w-0 items-start gap-3">
                      <span className={cn("mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full", tone.dot)} />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-navy group-hover:text-primary">{document.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {vehicle?.registrationNumber} · {vehicle?.make} {vehicle?.model} · {document.number}
                        </p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-3 pl-6 sm:pl-0">
                      <div className="text-right">
                        <p className="text-sm font-medium text-navy">{formatDate(document.expirationDate)}</p>
                        <p className={cn("text-xs font-medium", tone.text)}>{daysLabel(days)}</p>
                      </div>
                      <StatusBadge status={document.expiry.key} />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Button variant="outline" size="icon-sm" onClick={() => setMonth(subMonths(month, 1))} aria-label="Previous month">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <p className="font-display text-base font-semibold text-navy">{format(month, "MMMM yyyy")}</p>
                <Button variant="outline" size="icon-sm" onClick={() => setMonth(addMonths(month, 1))} aria-label="Next month">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                  <span key={day} className="py-1">{day}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day) => {
                  const key = format(day, "yyyy-MM-dd");
                  const dayDocs = docsByDay[key] || [];
                  const inMonth = isSameMonth(day, month);
                  const isSelected = selectedDay && isSameDay(day, selectedDay);
                  const hasExpired = dayDocs.some((document) => document.expiry.key === "expired");
                  const hasExpiring = dayDocs.some((document) => document.expiry.key === "expiring");
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={cn(
                        "relative flex min-h-[64px] flex-col items-center rounded-lg border p-1.5 text-left transition-colors sm:min-h-[76px] sm:p-2",
                        inMonth ? "border-border bg-background hover:border-primary/40" : "border-transparent bg-muted/20 text-muted-foreground",
                        isToday(day) && "ring-1 ring-primary/30",
                        isSelected && "border-primary bg-primary/5"
                      )}
                    >
                      <span className={cn("self-start text-xs font-medium sm:text-sm", isToday(day) && "text-primary")}>{format(day, "d")}</span>
                      {dayDocs.length > 0 && (
                        <span className="mt-auto flex flex-wrap items-center justify-center gap-0.5">
                          {dayDocs.length <= 3 ? (
                            dayDocs.map((document) => (
                              <span
                                key={document.id}
                                className={cn("h-1.5 w-1.5 rounded-full", document.expiry.key === "expired" ? "bg-destructive" : "bg-warning")}
                              />
                            ))
                          ) : (
                            <span className="rounded-full bg-primary/10 px-1.5 text-[10px] font-semibold text-primary">{dayDocs.length}</span>
                          )}
                        </span>
                      )}
                      {hasExpired && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-destructive" />}
                      {!hasExpired && hasExpiring && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-warning" />}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-warning" /> Expiring soon</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-destructive" /> Expired / urgent</span>
              </div>

              {selectedDay && (
                <div className="rounded-xl border border-border bg-muted/20 p-4">
                  <p className="mb-2 text-sm font-semibold text-navy">Documents expiring {format(selectedDay, "dd MMM yyyy")}</p>
                  {selectedDocs.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No documents expire on this day.</p>
                  ) : (
                    <ul className="space-y-2">
                      {selectedDocs.map((document) => (
                        <li key={document.id}>
                          <Link to={`${basePath}/${document.id}`} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2 text-sm hover:border-primary/40">
                            <span className="flex min-w-0 items-center gap-2">
                              <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                              <span className="truncate text-navy">{document.name}</span>
                            </span>
                            <span className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">{vehicleMap[document.vehicleId]?.registrationNumber}</span>
                              <StatusBadge status={document.expiry.key} />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
