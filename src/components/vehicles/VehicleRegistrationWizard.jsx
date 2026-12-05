import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardList,
  FileUp,
  Keyboard,
  ScanLine,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/common/Alert";
import { InfoRow } from "@/components/common/InfoRow";
import { FileDropzone } from "@/components/common/FileDropzone";
import { QrScanner } from "./QrScanner";
import { vehicleSchema } from "@/schemas";
import {
  DOCUMENT_CATEGORIES,
  OWNERSHIP_TYPES,
  VEHICLE_CATEGORIES,
  VEHICLE_TYPES,
} from "@/constants/documents";
import { vehicleService } from "@/services/vehicleService";
import { documentService } from "@/services/documentService";
import { cn } from "@/utils/cn";

const METHODS = [
  { key: "manual", label: "Enter manually", icon: Keyboard, description: "Type the vehicle details yourself." },
  { key: "qr", label: "Scan QR code", icon: ScanLine, description: "Use your camera to scan a registration QR code." },
  { key: "upload", label: "Upload document", icon: FileUp, description: "Attach a registration document and capture details." },
];

const STEPS = ["Method", "Details", "Review"];

export function VehicleRegistrationWizard({ ownerId, basePath, subscriptionActive, planLimit, currentCount = 0 }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [method, setMethod] = useState("manual");
  const [file, setFile] = useState(null);
  const [uploadDoc, setUploadDoc] = useState({ category: "roadworthiness", number: "", issueDate: "", expirationDate: "" });
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      registrationNumber: "",
      type: "Private",
      category: "Car",
      make: "",
      model: "",
      year: "",
      colour: "",
      vin: "",
      ownershipType: "Owned",
    },
  });

  const values = watch();
  const rootPath = basePath.split("/").slice(0, -1).join("/");
  const subscriptionPath = `${rootPath}/subscription`;

  const atLimit = planLimit != null && currentCount >= planLimit;

  if (!subscriptionActive) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <CardTitle>Subscription required</CardTitle>
          <CardDescription>An active plan is needed to register and track vehicles.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Your subscription is not active. You can still view existing vehicles and documents.
          </p>
          <div className="flex gap-2">
            <Button asChild variant="accent"><Link to={subscriptionPath}>Manage subscription</Link></Button>
            <Button asChild variant="outline"><Link to={basePath}>Back to vehicles</Link></Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (atLimit) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <CardTitle>Vehicle limit reached</CardTitle>
          <CardDescription>Your current plan covers {planLimit} vehicle(s).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">Upgrade your plan to register more vehicles.</p>
          <div className="flex gap-2">
            <Button asChild variant="accent"><Link to={subscriptionPath}>Upgrade plan</Link></Button>
            <Button asChild variant="outline"><Link to={basePath}>Back to vehicles</Link></Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  function applyScan(text) {
    let applied = false;
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object") {
        const mapping = {
          registrationNumber: parsed.registrationNumber || parsed.registration_number || parsed.reg,
          make: parsed.make,
          model: parsed.model,
          year: parsed.year,
          colour: parsed.colour || parsed.color,
          vin: parsed.vin || parsed.chassis,
          type: VEHICLE_TYPES.includes(parsed.type) ? parsed.type : undefined,
          category: VEHICLE_CATEGORIES.includes(parsed.category) ? parsed.category : undefined,
          ownershipType: OWNERSHIP_TYPES.includes(parsed.ownershipType) ? parsed.ownershipType : undefined,
        };
        Object.entries(mapping).forEach(([key, value]) => {
          if (value != null && value !== "") {
            setValue(key, value, { shouldValidate: true });
            applied = true;
          }
        });
      }
    } catch {
      // Not JSON — treat as a plain registration number below.
    }

    if (!applied) {
      const candidate = text.trim();
      if (/^[A-Za-z0-9-\s]{3,}$/.test(candidate)) {
        setValue("registrationNumber", candidate.toUpperCase(), { shouldValidate: true });
        toast.success("Registration number captured from QR code.");
      } else {
        toast.info("QR code scanned", {
          description: "We could not map this code to vehicle fields. Please continue manually.",
        });
      }
    } else {
      toast.success("Vehicle details applied from the QR code.");
    }
  }

  function validateUpload() {
    if (!file) {
      toast.error("Attach the registration document to continue.");
      return false;
    }
    if (!uploadDoc.number.trim() || uploadDoc.number.trim().length < 3) {
      toast.error("Enter a document number.");
      return false;
    }
    if (!uploadDoc.issueDate || !uploadDoc.expirationDate) {
      toast.error("Select the document issue and expiration dates.");
      return false;
    }
    if (new Date(uploadDoc.expirationDate) < new Date(uploadDoc.issueDate)) {
      toast.error("Expiration date must be after the issue date.");
      return false;
    }
    return true;
  }

  async function goNext() {
    if (step === 0) {
      setStep(1);
      return;
    }
    if (step === 1) {
      const valid = await trigger();
      if (!valid) {
        toast.error("Please complete the highlighted vehicle fields.");
        return;
      }
      if (method === "upload" && !validateUpload()) return;
      setStep(2);
    }
  }

  async function onSubmit() {
    setSubmitting(true);
    try {
      const vehicle = await vehicleService.create({
        ...values,
        ownerId,
        year: Number(values.year),
      });
      if (method === "upload") {
        await documentService.create({
          ownerId,
          vehicleId: vehicle.id,
          category: uploadDoc.category,
          number: uploadDoc.number,
          issueDate: uploadDoc.issueDate,
          expirationDate: uploadDoc.expirationDate,
          fileName: file?.name,
          fileType: file?.type,
          fileSize: file?.size,
        });
      }
      toast.success("Vehicle registered successfully.");
      navigate(`${basePath}/${vehicle.id}`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  const categoryLabel = DOCUMENT_CATEGORIES.find((item) => item.key === uploadDoc.category)?.label;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2 text-muted-foreground">
          <Link to={basePath}><ArrowLeft className="h-4 w-4" /> Back to vehicles</Link>
        </Button>
        <h1 className="font-display text-2xl font-bold tracking-tight text-navy sm:text-3xl">Register a vehicle</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Add a vehicle manually, scan its QR code, or upload a registration document.
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          {STEPS.map((label, index) => (
            <span key={label} className={cn(index <= step ? "text-primary" : "")}>
              {index + 1}. {label}
            </span>
          ))}
        </div>
        <Progress value={((step + 1) / STEPS.length) * 100} />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {step === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>How would you like to add this vehicle?</CardTitle>
              <CardDescription>You can always edit the details on the next step.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                {METHODS.map((item) => {
                  const Icon = item.icon;
                  const selected = method === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setMethod(item.key)}
                      className={cn(
                        "rounded-xl border p-4 text-left transition-colors",
                        selected ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "border-border hover:border-primary/40"
                      )}
                    >
                      <span className={cn("flex h-10 w-10 items-center justify-center rounded-lg", selected ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary")}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <p className="mt-3 font-medium text-navy">{item.label}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
                    </button>
                  );
                })}
              </div>

              {method === "qr" && (
                <div className="rounded-xl border border-border p-4">
                  <div className="mb-3 flex items-center gap-2 text-sm font-medium text-navy">
                    <Camera className="h-4 w-4" /> Scan vehicle QR code
                  </div>
                  <QrScanner onScan={applyScan} />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Tip: a QR code containing JSON like{" "}
                    <code className="rounded bg-muted px-1">{'{"registrationNumber":"LSD-482-KJ","make":"Toyota","model":"Corolla"}'}</code>{" "}
                    will prefill the form.
                  </p>
                </div>
              )}

              {method === "upload" && (
                <Alert variant="info">
                  <AlertDescription>
                  You will attach a registration document and enter its details on the next step.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Vehicle details</CardTitle>
              <CardDescription>Fields are validated before the vehicle is saved.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="registrationNumber">Registration number</Label>
                  <Input id="registrationNumber" placeholder="e.g. LSD-482-KJ" {...register("registrationNumber")} />
                  {errors.registrationNumber && <p className="text-xs text-destructive">{errors.registrationNumber.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Vehicle type</Label>
                  <Select value={values.type} onValueChange={(value) => setValue("type", value, { shouldValidate: true })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {VEHICLE_TYPES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select value={values.category} onValueChange={(value) => setValue("category", value, { shouldValidate: true })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {VEHICLE_CATEGORIES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="make">Make</Label>
                  <Input id="make" placeholder="e.g. Toyota" {...register("make")} />
                  {errors.make && <p className="text-xs text-destructive">{errors.make.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="model">Model</Label>
                  <Input id="model" placeholder="e.g. Corolla" {...register("model")} />
                  {errors.model && <p className="text-xs text-destructive">{errors.model.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="year">Year</Label>
                  <Input id="year" type="number" placeholder="e.g. 2019" {...register("year")} />
                  {errors.year && <p className="text-xs text-destructive">{errors.year.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="colour">Colour</Label>
                  <Input id="colour" placeholder="e.g. Silver" {...register("colour")} />
                  {errors.colour && <p className="text-xs text-destructive">{errors.colour.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="vin">VIN / chassis number</Label>
                  <Input id="vin" placeholder="e.g. JTDBR32E8J0123456" {...register("vin")} />
                  {errors.vin && <p className="text-xs text-destructive">{errors.vin.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Ownership type</Label>
                  <Select value={values.ownershipType} onValueChange={(value) => setValue("ownershipType", value, { shouldValidate: true })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {OWNERSHIP_TYPES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {method === "upload" && (
                <div className="space-y-4 rounded-xl border border-border p-4">
                  <div>
                    <p className="font-medium text-navy">Registration document</p>
                    <p className="text-xs text-muted-foreground">Attach a document and capture its details.</p>
                  </div>
                  <FileDropzone file={file} onFile={setFile} onRemove={() => setFile(null)} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label>Document category</Label>
                      <Select
                        value={uploadDoc.category}
                        onValueChange={(value) => setUploadDoc((prev) => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {DOCUMENT_CATEGORIES.map((item) => <SelectItem key={item.key} value={item.key}>{item.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="docNumber">Document number</Label>
                      <Input
                        id="docNumber"
                        value={uploadDoc.number}
                        onChange={(event) => setUploadDoc((prev) => ({ ...prev, number: event.target.value }))}
                        placeholder="e.g. RW-12345"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="docIssue">Issue date</Label>
                      <Input
                        id="docIssue"
                        type="date"
                        value={uploadDoc.issueDate}
                        onChange={(event) => setUploadDoc((prev) => ({ ...prev, issueDate: event.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="docExpiry">Expiration date</Label>
                      <Input
                        id="docExpiry"
                        type="date"
                        value={uploadDoc.expirationDate}
                        onChange={(event) => setUploadDoc((prev) => ({ ...prev, expirationDate: event.target.value }))}
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Review and confirm</CardTitle>
              <CardDescription>Check the details before registering the vehicle.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-x-8 sm:grid-cols-2">
                <div className="divide-y divide-border">
                  <InfoRow label="Registration" value={values.registrationNumber} />
                  <InfoRow label="Vehicle" value={`${values.make} ${values.model}`} />
                  <InfoRow label="Type / category" value={`${values.type} · ${values.category}`} />
                  <InfoRow label="Year" value={values.year} />
                </div>
                <div className="divide-y divide-border">
                  <InfoRow label="Colour" value={values.colour} />
                  <InfoRow label="VIN" value={values.vin} />
                  <InfoRow label="Ownership" value={values.ownershipType} />
                  <InfoRow label="Method" value={METHODS.find((item) => item.key === method)?.label} />
                </div>
              </div>
              {method === "upload" && (
                <div className="rounded-xl border border-border bg-muted/20 p-4">
                  <p className="mb-2 flex items-center gap-2 font-medium text-navy">
                    <ClipboardList className="h-4 w-4" /> Attached document
                  </p>
                  <InfoRow label="Category" value={categoryLabel} />
                  <InfoRow label="Number" value={uploadDoc.number} />
                  <InfoRow label="Expires" value={uploadDoc.expirationDate} />
                  <InfoRow label="File" value={file?.name} />
                </div>
              )}
              <Alert variant="info">
                <AlertDescription>
                  Vehicle data and documents are saved to your account and available from your dashboard.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        )}

        <div className="mt-4 flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={() => (step === 0 ? navigate(basePath) : setStep((prev) => prev - 1))}
          >
            <ArrowLeft className="h-4 w-4" /> {step === 0 ? "Cancel" : "Back"}
          </Button>
          {step < 2 ? (
            <Button type="button" variant="accent" onClick={goNext}>
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" variant="accent" disabled={submitting}>
              <CheckCircle2 className="h-4 w-4" /> {submitting ? "Registering…" : "Register vehicle"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
