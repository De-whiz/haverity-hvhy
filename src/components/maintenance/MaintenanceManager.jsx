import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle2, Plus, Trash2, Wrench } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useUserData } from "@/hooks/useUserData";
import { useSettingsStore } from "@/store/settingsStore";
import { maintenanceSchema } from "@/schemas";
import { maintenanceService } from "@/services/maintenanceService";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { formatDate } from "@/utils/format";

function deriveStatus(dueDate) {
  const days = differenceInCalendarDays(parseISO(dueDate), new Date());
  if (days < 0) return "overdue";
  if (days <= 3) return "due";
  return "upcoming";
}

export function MaintenanceManager({ ownerId }) {
  const { maintenance, vehicles } = useUserData(ownerId);
  const maintenanceTypes = useSettingsStore((state) => state.maintenanceTypes);
  const [statusFilter, setStatusFilter] = useState("all");
  const [vehicleFilter, setVehicleFilter] = useState("all");
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: {
      vehicleId: vehicles[0]?.id || "",
      type: "engine-oil",
      title: "",
      dueDate: "",
      mileage: "",
      notes: "",
    },
  });

  const vehicleId = watch("vehicleId");
  const type = watch("type");

  const vehicleMap = useMemo(
    () => Object.fromEntries(vehicles.map((vehicle) => [vehicle.id, vehicle])),
    [vehicles]
  );

  const filtered = useMemo(
    () =>
      maintenance
        .filter((record) => statusFilter === "all" || record.status === statusFilter)
        .filter((record) => vehicleFilter === "all" || record.vehicleId === vehicleFilter)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)),
    [maintenance, statusFilter, vehicleFilter]
  );

  const counts = maintenance.reduce(
    (acc, record) => {
      acc[record.status] = (acc[record.status] || 0) + 1;
      return acc;
    },
    { upcoming: 0, due: 0, overdue: 0, completed: 0 }
  );

  async function onSubmit(values) {
    try {
      await maintenanceService.create({
        ...values,
        ownerId,
        mileage: values.mileage === "" ? null : Number(values.mileage),
        status: deriveStatus(values.dueDate),
      });
      toast.success("Maintenance reminder added.");
      reset({
        vehicleId: vehicles[0]?.id || "",
        type: "engine-oil",
        title: "",
        dueDate: "",
        mileage: "",
        notes: "",
      });
      setAddOpen(false);
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function complete(record) {
    await maintenanceService.complete(record.id);
    toast.success("Maintenance marked complete.");
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await maintenanceService.remove(deleteTarget.id);
    toast.success("Maintenance reminder deleted.");
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Upcoming" value={counts.upcoming} icon={Wrench} hint="Scheduled ahead" />
        <StatCard label="Due" value={counts.due} icon={Wrench} tone="warning" hint="Within 3 days" />
        <StatCard label="Overdue" value={counts.overdue} icon={Wrench} tone="danger" hint="Past due date" />
        <StatCard label="Completed" value={counts.completed} icon={CheckCircle2} tone="success" hint="History retained" />
      </div>

      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40" aria-label="Filter by status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="due">Due</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={vehicleFilter} onValueChange={setVehicleFilter}>
            <SelectTrigger className="w-48" aria-label="Filter by vehicle"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All vehicles</SelectItem>
              {vehicles.map((vehicle) => (
                <SelectItem key={vehicle.id} value={vehicle.id}>{vehicle.registrationNumber}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="accent" onClick={() => setAddOpen(true)} disabled={vehicles.length === 0}>
          <Plus className="h-4 w-4" /> Add reminder
        </Button>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No maintenance reminders"
          description="Add a maintenance reminder to track servicing, tyres, brakes and more."
          action={<Button variant="accent" onClick={() => setAddOpen(true)} disabled={vehicles.length === 0}><Plus className="h-4 w-4" /> Add reminder</Button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reminder</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Due date</TableHead>
                <TableHead>Mileage</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>
                    <p className="font-medium text-navy">{record.title}</p>
                    {record.notes && <p className="max-w-[240px] truncate text-xs text-muted-foreground">{record.notes}</p>}
                  </TableCell>
                  <TableCell className="text-sm">{vehicleMap[record.vehicleId]?.registrationNumber || "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {maintenanceTypes.find((item) => item.key === record.type)?.label || record.type}
                  </TableCell>
                  <TableCell className="text-sm">{formatDate(record.dueDate)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {record.mileage ? `${record.mileage.toLocaleString()} km` : "—"}
                  </TableCell>
                  <TableCell><StatusBadge status={record.status} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {record.status !== "completed" && (
                        <Button variant="ghost" size="sm" onClick={() => complete(record)}>
                          <CheckCircle2 className="h-4 w-4" /> Complete
                        </Button>
                      )}
                      <Button variant="ghost" size="icon-sm" aria-label="Delete reminder" onClick={() => setDeleteTarget(record)}>
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog
        open={addOpen}
        onOpenChange={(value) => {
          setAddOpen(value);
          if (!value) reset();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add maintenance reminder</DialogTitle>
            <DialogDescription>Keep servicing and inspections on schedule.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Vehicle</Label>
                <Select value={vehicleId} onValueChange={(value) => setValue("vehicleId", value, { shouldValidate: true })}>
                  <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                  <SelectContent>
                    {vehicles.map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id}>{vehicle.registrationNumber}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.vehicleId && <p className="text-xs text-destructive">{errors.vehicleId.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={type} onValueChange={(value) => setValue("type", value, { shouldValidate: true })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {maintenanceTypes.map((item) => <SelectItem key={item.key} value={item.key}>{item.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input id="title" placeholder="e.g. Engine oil change" {...register("title")} />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="dueDate">Due date</Label>
                <Input id="dueDate" type="date" {...register("dueDate")} />
                {errors.dueDate && <p className="text-xs text-destructive">{errors.dueDate.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mileage">Mileage (km, optional)</Label>
                <Input id="mileage" type="number" {...register("mileage")} />
                {errors.mileage && <p className="text-xs text-destructive">{errors.mileage.message}</p>}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" rows={3} {...register("notes")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button type="submit" variant="accent" disabled={isSubmitting}>
                {isSubmitting ? "Saving…" : "Add reminder"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
        title="Delete reminder?"
        description="This maintenance reminder will be permanently removed."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
