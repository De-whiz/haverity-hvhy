import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Car,
  CheckCircle2,
  FileText,
  Rocket,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { FileDropzone } from "@/components/common/FileDropzone";
import { LogoMark } from "@/components/common/Logo";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useAuthStore } from "@/store/authStore";
import { useDataStore } from "@/store/dataStore";
import { vehicleService } from "@/services/vehicleService";
import { documentService } from "@/services/documentService";
import { subscriptionService } from "@/services/subscriptionService";
import { DOCUMENT_CATEGORIES } from "@/constants/documents";
import { PLAN_CATALOG, planPrice } from "@/constants/plans";
import { formatCurrency } from "@/utils/format";
import { dashboardPathForRole } from "@/utils/routes";
import { cn } from "@/utils/cn";

const STEPS = ["Welcome", "Account type", "Add vehicle", "Add document", "Review", "Subscription", "Complete"];
const today = format(new Date(), "yyyy-MM-dd");

export default function OnboardingPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const completeOnboarding = useAuthStore((state) => state.completeOnboarding);

  const vehicles = useDataStore((state) => state.vehicles);
  const existingVehicle = useMemo(
    () => vehicles.find((vehicle) => vehicle.ownerId === user?.id) || null,
    [vehicles, user?.id]
  );

  const [step, setStep] = useState(1);
  const [accountType, setAccountType] = useState(user?.accountType || "individual");
  const [createdVehicle, setCreatedVehicle] = useState(existingVehicle);
  const [createdDocs, setCreatedDocs] = useState([]);
  const [saving, setSaving] = useState(false);

  const [vehicleForm, setVehicleForm] = useState({
    registrationNumber: "",
    make: "",
    model: "",
    type: "Private",
    category: "Car",
  });

  const [docForm, setDocForm] = useState({
    category: "roadworthiness",
    number: "",
    issueDate: today,
    expirationDate: format(new Date(new Date().setFullYear(new Date().getFullYear() + 1)), "yyyy-MM-dd"),
  });
  const [docFile, setDocFile] = useState(null);

  const [billing, setBilling] = useState("monthly");
  const [selectedPlan, setSelectedPlan] = useState(null);

  const progress = ((step - 1) / (STEPS.length - 1)) * 100;
  const plans = PLAN_CATALOG.filter((plan) => plan.audience === accountType);

  function next() {
    setStep((value) => Math.min(value + 1, STEPS.length));
  }
  function back() {
    setStep((value) => Math.max(value - 1, 1));
  }

  function saveAccountType() {
    if (accountType !== user.accountType) {
      updateProfile({ accountType, role: accountType === "corporate" ? "corporate" : "user" });
    }
    next();
  }

  async function addVehicle() {
    if (!vehicleForm.registrationNumber || !vehicleForm.make || !vehicleForm.model) {
      toast.error("Enter the registration number, make and model.");
      return;
    }
    setSaving(true);
    try {
      const vehicle = await vehicleService.create({
        ownerId: user.id,
        registrationNumber: vehicleForm.registrationNumber.toUpperCase(),
        make: vehicleForm.make,
        model: vehicleForm.model,
        type: vehicleForm.type,
        category: vehicleForm.category,
        year: new Date().getFullYear() - 5,
        colour: "To be confirmed",
        vin: `VIN-${Date.now().toString().slice(-9)}`,
        ownershipType: "Owned",
      });
      setCreatedVehicle(vehicle);
      toast.success("Vehicle added. You can complete the remaining details later.");
      next();
    } finally {
      setSaving(false);
    }
  }

  async function addDocument() {
    if (!createdVehicle) {
      toast.error("Add a vehicle before attaching a document.");
      return;
    }
    if (!docForm.number) {
      toast.error("Enter a document number.");
      return;
    }
    setSaving(true);
    try {
      const document = await documentService.create({
        vehicleId: createdVehicle.id,
        ownerId: user.id,
        category: docForm.category,
        number: docForm.number,
        issueDate: new Date(docForm.issueDate).toISOString(),
        expirationDate: new Date(docForm.expirationDate).toISOString(),
        fileName: docFile?.name || `${docForm.category}-document.pdf`,
        fileType: docFile?.type || "application/pdf",
        fileSize: docFile?.size || 0,
      });
      setCreatedDocs((docs) => [document, ...docs]);
      setDocForm({ ...docForm, number: "" });
      setDocFile(null);
      toast.success("Document added to the review list.");
    } finally {
      setSaving(false);
    }
  }

  async function finish() {
    setSaving(true);
    try {
      if (selectedPlan) {
        await subscriptionService.subscribe(user.id, selectedPlan, billing);
      }
      completeOnboarding();
      toast.success("Onboarding complete. Welcome to Haverity HVHY.");
      navigate(dashboardPathForRole(accountType === "corporate" ? "corporate" : "user"), { replace: true });
    } finally {
      setSaving(false);
    }
  }

  function skipStep() {
    if (step === 2) {
      setAccountType(user.accountType);
    }
    next();
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <LogoMark className="h-7 w-auto" />
        <button
          type="button"
          onClick={() => {
            completeOnboarding();
            navigate(dashboardPathForRole(user.role), { replace: true });
          }}
          className="text-xs font-medium text-muted-foreground hover:text-accent"
        >
          Continue later
        </button>
      </div>

      <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>Step {step} of {STEPS.length} · {STEPS[step - 1]}</span>
        <span>{Math.round(progress)}%</span>
      </div>
      <Progress value={progress} className="mb-8" />

      <Card>
        <CardContent className="p-6 sm:p-8">
          {step === 1 && (
            <div>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Sparkles className="h-6 w-6" />
              </span>
              <h1 className="mt-5 font-display text-2xl font-bold text-navy">
                Welcome, {user.fullName.split(" ")[0]}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Let&apos;s set up Haverity HVHY in a few short steps. You can skip non-essential steps and
                complete them later from your dashboard.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
                {[
                  "Confirm your account type.",
                  "Add your first vehicle and a document.",
                  "Review what you have added.",
                  "Optionally choose a subscription.",
                ].map((text) => (
                  <li key={text} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> {text}</li>
                ))}
              </ul>
              <Button className="mt-6" variant="accent" onClick={next}>
                Get started <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h1 className="font-display text-xl font-bold text-navy">Confirm account type</h1>
              <p className="mt-1 text-sm text-muted-foreground">You can change this before finishing onboarding.</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  { key: "individual", icon: UserRound, title: "Individual", text: "Personal vehicle management" },
                  { key: "corporate", icon: Building2, title: "Corporate", text: "Company fleet and employees" },
                ].map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setAccountType(option.key)}
                    className={cn(
                      "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors",
                      accountType === option.key ? "border-accent bg-accent/5" : "border-border hover:border-primary/40"
                    )}
                    aria-pressed={accountType === option.key}
                  >
                    <option.icon className={cn("h-5 w-5", accountType === option.key ? "text-accent" : "text-muted-foreground")} />
                    <span>
                      <span className="block text-sm font-semibold text-navy">{option.title}</span>
                      <span className="block text-xs text-muted-foreground">{option.text}</span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button variant="outline" onClick={back}><ArrowLeft className="h-4 w-4" /> Back</Button>
                <Button variant="accent" onClick={saveAccountType}>Continue <ArrowRight className="h-4 w-4" /></Button>
                <Button variant="ghost" onClick={skipStep}>Skip for now</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h1 className="font-display text-xl font-bold text-navy">Add your first vehicle</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter the essentials now. You can add full details and documents from your dashboard.
              </p>
              {createdVehicle ? (
                <div className="mt-5 rounded-lg border border-success/30 bg-success/10 p-4 text-sm text-[#0b6b46]">
                  <p className="font-semibold">{createdVehicle.registrationNumber} · {createdVehicle.make} {createdVehicle.model}</p>
                  <p className="text-xs">Vehicle already added to your account.</p>
                </div>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Registration number</Label>
                    <Input
                      value={vehicleForm.registrationNumber}
                      onChange={(event) => setVehicleForm({ ...vehicleForm, registrationNumber: event.target.value })}
                      placeholder="LSD-482-KJ"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Vehicle type</Label>
                    <select
                      className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                      value={vehicleForm.type}
                      onChange={(event) => setVehicleForm({ ...vehicleForm, type: event.target.value })}
                    >
                      <option>Private</option>
                      <option>Commercial</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Make</Label>
                    <Input value={vehicleForm.make} onChange={(event) => setVehicleForm({ ...vehicleForm, make: event.target.value })} placeholder="Toyota" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Model</Label>
                    <Input value={vehicleForm.model} onChange={(event) => setVehicleForm({ ...vehicleForm, model: event.target.value })} placeholder="Corolla" />
                  </div>
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-2">
                <Button variant="outline" onClick={back}><ArrowLeft className="h-4 w-4" /> Back</Button>
                {!createdVehicle && (
                  <Button variant="accent" onClick={addVehicle} disabled={saving}>
                    {saving ? "Adding…" : "Save vehicle"}
                  </Button>
                )}
                <Button variant="ghost" onClick={skipStep}>Skip for now</Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h1 className="font-display text-xl font-bold text-navy">Add a document (optional)</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {createdVehicle
                  ? `Attach a document to ${createdVehicle.registrationNumber}.`
                  : "Add a vehicle first before attaching documents."}
              </p>
              <div className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Document category</Label>
                    <select
                      className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                      value={docForm.category}
                      onChange={(event) => setDocForm({ ...docForm, category: event.target.value })}
                    >
                      {DOCUMENT_CATEGORIES.map((category) => (
                        <option key={category.key} value={category.key}>{category.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Document number</Label>
                    <Input value={docForm.number} onChange={(event) => setDocForm({ ...docForm, number: event.target.value })} placeholder="RW-12345" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Issue date</Label>
                    <Input type="date" value={docForm.issueDate} onChange={(event) => setDocForm({ ...docForm, issueDate: event.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Expiration date</Label>
                    <Input type="date" value={docForm.expirationDate} onChange={(event) => setDocForm({ ...docForm, expirationDate: event.target.value })} />
                  </div>
                </div>
                <FileDropzone file={docFile} onFile={setDocFile} onRemove={() => setDocFile(null)} disabled={!createdVehicle} />
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button variant="outline" onClick={back}><ArrowLeft className="h-4 w-4" /> Back</Button>
                <Button variant="accent" onClick={addDocument} disabled={saving || !createdVehicle}>
                  {saving ? "Adding…" : "Add document"}
                </Button>
                <Button variant="ghost" onClick={() => { setDocFile(null); next(); }}>Skip for now</Button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div>
              <h1 className="font-display text-xl font-bold text-navy">Review your information</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Confirm the vehicle and documents added during onboarding.
              </p>
              <div className="mt-5 space-y-3">
                {createdVehicle ? (
                  <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/20 p-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Car className="h-5 w-5" /></span>
                    <div>
                      <p className="text-sm font-semibold text-navy">{createdVehicle.registrationNumber}</p>
                      <p className="text-xs text-muted-foreground">{createdVehicle.make} {createdVehicle.model} · {createdVehicle.type}</p>
                    </div>
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No vehicle added yet. You can add one from your dashboard.</p>
                )}
                {createdDocs.length === 0 ? (
                  <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No documents added yet.</p>
                ) : (
                  createdDocs.map((document) => (
                    <div key={document.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-4">
                      <div className="flex items-center gap-3">
                        <FileText className="h-4 w-4 text-primary" />
                        <div>
                          <p className="text-sm font-semibold text-navy">{document.name}</p>
                          <p className="text-xs text-muted-foreground">{document.number}</p>
                        </div>
                      </div>
                      <StatusBadge status="pending" />
                    </div>
                  ))
                )}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button variant="outline" onClick={back}><ArrowLeft className="h-4 w-4" /> Back</Button>
                <Button variant="accent" onClick={next}>Continue <ArrowRight className="h-4 w-4" /></Button>
              </div>
            </div>
          )}

          {step === 6 && (
            <div>
              <h1 className="font-display text-xl font-bold text-navy">Choose a subscription</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Optional during onboarding. You can add or change a plan later from your dashboard.
              </p>
              <div className="mt-3 inline-flex rounded-lg border border-border bg-white p-1">
                {["monthly", "annual"].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setBilling(option)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-xs font-medium capitalize",
                      billing === option ? "bg-navy text-white" : "text-muted-foreground"
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {plans.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan.id)}
                    className={cn(
                      "rounded-lg border p-4 text-left transition-colors",
                      selectedPlan === plan.id ? "border-accent bg-accent/5" : "border-border hover:border-primary/40"
                    )}
                    aria-pressed={selectedPlan === plan.id}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-display text-base font-semibold text-navy">{plan.name}</p>
                      {plan.highlighted && <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-semibold text-accent">Popular</span>}
                    </div>
                    <p className="mt-1 font-display text-xl font-bold text-navy">{formatCurrency(planPrice(plan, billing))}<span className="text-xs font-normal text-muted-foreground">{billing === "annual" ? "/yr" : "/mo"}</span></p>
                    <p className="mt-1 text-xs text-muted-foreground">Up to {plan.vehicleLimit} vehicles · {plan.userLimit} user(s)</p>
                  </button>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button variant="outline" onClick={back}><ArrowLeft className="h-4 w-4" /> Back</Button>
                <Button variant="accent" onClick={next}>Continue <ArrowRight className="h-4 w-4" /></Button>
                <Button variant="ghost" onClick={() => { setSelectedPlan(null); next(); }}>Skip for now</Button>
              </div>
            </div>
          )}

          {step === 7 && (
            <div>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Rocket className="h-6 w-6" />
              </span>
              <h1 className="mt-5 font-display text-2xl font-bold text-navy">You&apos;re all set</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Your workspace is ready. Here is a summary of what was set up.
              </p>
              <dl className="mt-5 space-y-2 rounded-lg border border-border bg-muted/20 p-4 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Account type</dt><dd className="font-medium capitalize text-navy">{accountType}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Vehicle</dt><dd className="font-medium text-navy">{createdVehicle ? createdVehicle.registrationNumber : "Add later"}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Documents</dt><dd className="font-medium text-navy">{createdDocs.length}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Subscription</dt><dd className="font-medium text-navy">{selectedPlan ? "Selected" : "Choose later"}</dd></div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button variant="outline" onClick={back}><ArrowLeft className="h-4 w-4" /> Back</Button>
                <Button variant="accent" onClick={finish} disabled={saving}>
                  {saving ? "Finishing…" : "Go to dashboard"} <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
