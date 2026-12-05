import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarClock,
  Download,
  FileText,
  History,
  RefreshCcw,
  ShieldCheck,
  UploadCloud,
  User,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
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
import { FileDropzone } from "@/components/common/FileDropzone";
import { EmptyState } from "@/components/common/EmptyState";
import { useDataStore } from "@/store/dataStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useUserData } from "@/hooks/useUserData";
import { renewalSchema } from "@/schemas";
import { DOCUMENT_CATEGORY_MAP } from "@/constants/documents";
import { documentService } from "@/services/documentService";
import { getExpiryStatus, daysLabel } from "@/utils/expiry";
import { formatDate, formatDateTime, formatFileSize } from "@/utils/format";
import { cn } from "@/utils/cn";

export function DocumentDetail({ documentId, basePath, vehicleBasePath }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const document = useDataStore((state) => state.documents.find((item) => item.id === documentId));
  const vehicle = useDataStore((state) => state.vehicles.find((item) => item.id === document?.vehicleId));
  const thresholds = useSettingsStore((state) => state.thresholds);
  const { subscription } = useUserData(document?.ownerId);
  const [renewOpen, setRenewOpen] = useState(false);
  const [file, setFile] = useState(null);

  const subscriptionActive = subscription?.status === "active";
  const subscriptionPath = `${basePath.split("/documents")[0]}/subscription`;
  const expiry = document ? getExpiryStatus(document.expirationDate, thresholds) : null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(renewalSchema),
    defaultValues: { number: "", issueDate: "", expirationDate: "" },
  });

  useEffect(() => {
    if (document) {
      reset({
        number: document.number,
        issueDate: new Date().toISOString().slice(0, 10),
        expirationDate: "",
      });
    }
  }, [document, reset]);

  useEffect(() => {
    if (searchParams.get("renew") === "1") {
      openRenew();
      const next = new URLSearchParams(searchParams);
      next.delete("renew");
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  function openRenew() {
    if (!subscriptionActive) {
      toast.error("An active subscription is required to renew documents.", {
        description: "You can still view this document and its history.",
      });
      navigate(subscriptionPath);
      return;
    }
    setRenewOpen(true);
  }

  async function onRenew(values) {
    try {
      await documentService.renew(document.id, {
        ...values,
        fileName: file?.name || document.fileName,
        fileType: file?.type || document.fileType,
        fileSize: file?.size || document.fileSize,
      });
      toast.success("Document renewal submitted for verification.");
      setRenewOpen(false);
      setFile(null);
    } catch (error) {
      toast.error(error.message);
    }
  }

  if (!document) {
    return (
      <EmptyState
        icon={FileText}
        title="Document not found"
        description="This document may have been removed or you may not have access to it."
        action={<Button asChild variant="accent"><Link to={basePath}>Back to documents</Link></Button>}
      />
    );
  }

  const category = DOCUMENT_CATEGORY_MAP[document.category];
  const days = expiry?.days;

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2 text-muted-foreground">
          <Link to={basePath}><ArrowLeft className="h-4 w-4" /> Back to documents</Link>
        </Button>
        <PageHeader
          title={document.name}
          description={`${vehicle?.registrationNumber || "Vehicle"} · ${category?.shortLabel || "Document"}`}
          actions={
            <>
              <Button
                variant="outline"
                onClick={() =>
                  toast.success("Download ready", {
                    description: `${document.fileName} is ready to download.`,
                  })
                }
              >
                <Download className="h-4 w-4" /> Download
              </Button>
              <Button variant="accent" onClick={openRenew}>
                <RefreshCcw className="h-4 w-4" /> Renew document
              </Button>
            </>
          }
        >
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <StatusBadge status={expiry?.key} />
            <StatusBadge status={document.verificationStatus} />
            <span
              className={cn(
                "text-sm font-medium",
                days != null && days < 0 ? "text-destructive" : days != null && days <= 30 ? "text-[#8a5a00]" : "text-success"
              )}
            >
              {daysLabel(days)}
            </span>
          </div>
        </PageHeader>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Document details</CardTitle>
              <CardDescription>Recorded information for this document.</CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              <InfoRow label="Document category" value={category?.label || document.category} />
              <InfoRow label="Document number" value={document.number} />
              <InfoRow label="Vehicle" value={vehicle ? `${vehicle.registrationNumber} · ${vehicle.make} ${vehicle.model}` : "—"} />
              <InfoRow label="Issue date" value={formatDate(document.issueDate)} />
              <InfoRow label="Expiration date" value={formatDate(document.expirationDate)} />
              <InfoRow label="Verification status"><StatusBadge status={document.verificationStatus} /></InfoRow>
              <InfoRow label="Uploaded" value={formatDateTime(document.uploadedAt)} />
              <InfoRow label="File" value={`${document.fileName} (${formatFileSize(document.fileSize)})`} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="flex items-center gap-2"><History className="h-4 w-4" /> Version history</CardTitle>
                <CardDescription>Previous records retained after renewal.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {document.versions?.length ? (
                <ol className="relative space-y-4 border-l border-border pl-5">
                  {document.versions.map((version) => (
                    <li key={version.id} className="relative">
                      <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-background bg-primary" />
                      <p className="text-sm font-medium text-navy">{formatDate(version.issueDate)} → {formatDate(version.expirationDate)}</p>
                      <p className="text-xs text-muted-foreground">{version.fileName} · {version.note}</p>
                      <p className="text-[11px] text-muted-foreground">Uploaded {formatDateTime(version.uploadedAt)}</p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-muted-foreground">No previous versions recorded yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Document preview</CardTitle>
              <CardDescription>Preview available for supported files.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex aspect-[3/4] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <FileText className="h-7 w-7" />
                </span>
                <p className="mt-4 text-sm font-medium text-navy">{document.fileName}</p>
                <p className="text-xs text-muted-foreground">{formatFileSize(document.fileSize)} · {document.fileType}</p>
                <p className="mt-4 text-xs text-muted-foreground">
                  File previews are available for supported formats.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Owner</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <User className="h-4 w-4" /> {vehicle?.ownerId === "u-corporate" ? "Corporate fleet record" : "Individual owner record"}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <ShieldCheck className="h-4 w-4" /> {document.verificationStatus === "verified" ? "Verified by Haverity HVHY" : "Awaiting verification"}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <CalendarClock className="h-4 w-4" /> Reminder intervals: 30, 14, 7 and 3 days
              </div>
              <Separator />
              <Button asChild variant="outline" className="w-full">
                <Link to={vehicle && vehicleBasePath ? `${vehicleBasePath}/${vehicle.id}` : vehicleBasePath || basePath}>
                  View vehicle
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog
        open={renewOpen}
        onOpenChange={(value) => {
          setRenewOpen(value);
          if (!value) setFile(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renew {document.name}</DialogTitle>
            <DialogDescription>
              Upload the renewed document and confirm the new validity dates. Previous details are retained in version history.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onRenew)} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label>Document number</Label>
              <Input {...register("number")} />
              {errors.number && <p className="text-xs text-destructive">{errors.number.message}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Issue date</Label>
                <Input type="date" {...register("issueDate")} />
                {errors.issueDate && <p className="text-xs text-destructive">{errors.issueDate.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Expiration date</Label>
                <Input type="date" {...register("expirationDate")} />
                {errors.expirationDate && <p className="text-xs text-destructive">{errors.expirationDate.message}</p>}
              </div>
            </div>
            <FileDropzone
              file={file}
              onFile={setFile}
              onRemove={() => setFile(null)}
              hint="Attach the renewed document (PDF, JPG, PNG up to 10MB)"
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRenewOpen(false)}>Cancel</Button>
              <Button type="submit" variant="accent" disabled={isSubmitting}>
                <UploadCloud className="h-4 w-4" /> {isSubmitting ? "Submitting…" : "Submit renewal"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
