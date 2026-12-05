import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarClock,
  Car,
  FileText,
  PencilLine,
  Plus,
  RefreshCcw,
  Wrench,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { InfoRow } from "@/components/common/InfoRow";
import { EmptyState } from "@/components/common/EmptyState";
import { StatCard } from "@/components/common/StatCard";
import { DocumentUploadDialog } from "@/components/documents/DocumentUploadDialog";
import { useDataStore } from "@/store/dataStore";
import { useVehicleDocuments, useUserData } from "@/hooks/useUserData";
import { correctionSchema } from "@/schemas";
import { daysLabel } from "@/utils/expiry";
import { formatDate } from "@/utils/format";
import { MAINTENANCE_TYPES } from "@/data/maintenance";
import { vehicleService } from "@/services/vehicleService";
import { cn } from "@/utils/cn";

const CORRECTION_FIELDS = [
  { key: "registrationNumber", label: "Registration number" },
  { key: "make", label: "Make" },
  { key: "model", label: "Model" },
  { key: "year", label: "Year" },
  { key: "colour", label: "Colour" },
  { key: "vin", label: "VIN / chassis number" },
  { key: "ownershipType", label: "Ownership type" },
];

export function VehicleDetail({ vehicleId, basePath, documentBasePath, expiryPath, maintenancePath }) {
  const navigate = useNavigate();
  const vehicle = useDataStore((state) => state.vehicles.find((item) => item.id === vehicleId));
  const documents = useVehicleDocuments(vehicleId);
  const { maintenance, subscription } = useUserData(vehicle?.ownerId);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [correctionOpen, setCorrectionOpen] = useState(false);

  const subscriptionActive = subscription?.status === "active";
  const vehicleMaintenance = maintenance.filter((record) => record.vehicleId === vehicleId);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(correctionSchema),
    defaultValues: { field: "registrationNumber", requestedValue: "", reason: "" },
  });

  const correctionField = watch("field");

  if (!vehicle) {
    return (
      <EmptyState
        icon={Car}
        title="Vehicle not found"
        description="This vehicle may have been removed or you may not have access to it."
        action={<Button asChild variant="accent"><Link to={basePath}>Back to vehicles</Link></Button>}
      />
    );
  }

  const expired = documents.filter((document) => document.expiry.key === "expired").length;
  const expiring = documents.filter((document) => document.expiry.key === "expiring").length;

  function openUpload() {
    if (!subscriptionActive) {
      toast.error("An active subscription is required to upload documents.");
      return;
    }
    setUploadOpen(true);
  }

  async function onCorrection(values) {
    try {
      await vehicleService.submitCorrection({
        ...values,
        ownerId: vehicle.ownerId,
        vehicleId: vehicle.id,
        currentValue: vehicle[values.field],
      });
      toast.success("Correction request submitted for review.");
      setCorrectionOpen(false);
      reset();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2 text-muted-foreground">
          <Link to={basePath}><ArrowLeft className="h-4 w-4" /> Back to vehicles</Link>
        </Button>
        <PageHeader
          title={vehicle.registrationNumber}
          description={`${vehicle.make} ${vehicle.model} · ${vehicle.year} · ${vehicle.colour}`}
          actions={
            <>
              <Button variant="outline" onClick={() => setCorrectionOpen(true)}>
                <PencilLine className="h-4 w-4" /> Request correction
              </Button>
              <Button variant="accent" onClick={openUpload}>
                <Plus className="h-4 w-4" /> Add document
              </Button>
            </>
          }
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Documents" value={documents.length} icon={FileText} hint="Total tracked records" />
        <StatCard label="Expiring soon" value={expiring} icon={CalendarClock} tone="warning" hint="Within the next 30 days" />
        <StatCard label="Expired" value={expired} icon={CalendarClock} tone="danger" hint="Require renewal" />
        <StatCard label="Maintenance" value={vehicleMaintenance.filter((item) => item.status !== "completed").length} icon={Wrench} tone="accent" hint="Open reminders" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Vehicle documents</CardTitle>
              <CardDescription>Documents attached to this vehicle.</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to={`${documentBasePath}?q=${encodeURIComponent(vehicle.registrationNumber)}`}>View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {documents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center">
                <p className="text-sm font-medium text-navy">No documents attached</p>
                <p className="mt-1 text-sm text-muted-foreground">Add a document to start monitoring its expiry date.</p>
                <Button variant="accent" size="sm" className="mt-3" onClick={openUpload}>
                  <Plus className="h-4 w-4" /> Add document
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {documents
                  .sort((a, b) => (a.expiry.days ?? 0) - (b.expiry.days ?? 0))
                  .map((document) => {
                    const days = document.expiry.days;
                    return (
                      <li key={document.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <Link to={`${documentBasePath}/${document.id}`} className="group flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <FileText className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="font-medium text-navy group-hover:text-primary">{document.name}</p>
                            <p className="text-xs text-muted-foreground">{document.number}</p>
                          </div>
                        </Link>
                        <div className="flex items-center gap-3 pl-11 sm:pl-0">
                          <div className="text-right">
                            <p className="text-xs font-medium text-navy">{formatDate(document.expirationDate)}</p>
                            <p className={cn("text-[11px]", days != null && days < 0 ? "text-destructive" : days != null && days <= 30 ? "text-[#8a5a00]" : "text-success")}>
                              {daysLabel(days)}
                            </p>
                          </div>
                          <StatusBadge status={document.expiry.key} />
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Renew document"
                            onClick={() => navigate(`${documentBasePath}/${document.id}?renew=1`)}
                          >
                            <RefreshCcw className="h-4 w-4" />
                          </Button>
                        </div>
                      </li>
                    );
                  })}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Vehicle information</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              <InfoRow label="Registration" value={vehicle.registrationNumber} />
              <InfoRow label="Make & model" value={`${vehicle.make} ${vehicle.model}`} />
              <InfoRow label="Type" value={vehicle.type} />
              <InfoRow label="Category" value={vehicle.category} />
              <InfoRow label="Year" value={vehicle.year} />
              <InfoRow label="Colour" value={vehicle.colour} />
              <InfoRow label="VIN" value={vehicle.vin} />
              <InfoRow label="Ownership" value={vehicle.ownershipType} />
              <InfoRow label="Added" value={formatDate(vehicle.createdAt)} />
            </CardContent>
          </Card>

          {maintenancePath && (
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle>Maintenance</CardTitle>
                <Button asChild variant="ghost" size="sm">
                  <Link to={maintenancePath}>Manage</Link>
                </Button>
              </CardHeader>
              <CardContent>
                {vehicleMaintenance.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No maintenance reminders for this vehicle.</p>
                ) : (
                  <ul className="space-y-3">
                    {vehicleMaintenance.slice(0, 4).map((record) => (
                      <li key={record.id} className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-navy">{record.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {MAINTENANCE_TYPES.find((type) => type.key === record.type)?.label || record.type} · due {formatDate(record.dueDate)}
                          </p>
                        </div>
                        <StatusBadge status={record.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          )}

          {expiryPath && (
            <Button asChild variant="outline" className="w-full">
              <Link to={expiryPath}><CalendarClock className="h-4 w-4" /> Open expiry monitor</Link>
            </Button>
          )}
        </div>
      </div>

      <DocumentUploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        ownerId={vehicle.ownerId}
        vehicles={[vehicle]}
        defaultVehicleId={vehicle.id}
      />

      <Dialog
        open={correctionOpen}
        onOpenChange={(value) => {
          setCorrectionOpen(value);
          if (!value) reset();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request a correction</DialogTitle>
            <DialogDescription>
              Submit a correction request for review. Vehicle records are not edited immediately.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onCorrection)} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label>Field to correct</Label>
              <Select
                value={correctionField}
                onValueChange={(value) => {
                  setValue("field", value, { shouldValidate: true });
                  setValue("requestedValue", String(vehicle[value] ?? ""));
                }}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CORRECTION_FIELDS.map((field) => (
                    <SelectItem key={field.key} value={field.key}>{field.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="requestedValue">Corrected value</Label>
              <Input id="requestedValue" {...register("requestedValue")} />
              {errors.requestedValue && <p className="text-xs text-destructive">{errors.requestedValue.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reason">Reason</Label>
              <Textarea id="reason" rows={3} placeholder="Explain why this correction is needed…" {...register("reason")} />
              {errors.reason && <p className="text-xs text-destructive">{errors.reason.message}</p>}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCorrectionOpen(false)}>Cancel</Button>
              <Button type="submit" variant="accent" disabled={isSubmitting}>
                {isSubmitting ? "Submitting…" : "Submit request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
