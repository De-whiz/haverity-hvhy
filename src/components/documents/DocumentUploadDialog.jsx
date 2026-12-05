import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { UploadCloud } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileDropzone } from "@/components/common/FileDropzone";
import { documentSchema } from "@/schemas";
import { DOCUMENT_CATEGORIES } from "@/constants/documents";
import { documentService } from "@/services/documentService";

export function DocumentUploadDialog({ open, onOpenChange, ownerId, vehicles, defaultVehicleId }) {
  const [file, setFile] = useState(null);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(documentSchema),
    defaultValues: {
      vehicleId: defaultVehicleId || vehicles?.[0]?.id || "",
      category: "roadworthiness",
      number: "",
      issueDate: "",
      expirationDate: "",
    },
  });

  const category = watch("category");
  const vehicleId = watch("vehicleId");

  async function onSubmit(values) {
    try {
      await documentService.create({
        ...values,
        ownerId,
        fileName: file?.name || `${values.category}-document.pdf`,
        fileType: file?.type || "application/pdf",
        fileSize: file?.size || 0,
      });
      toast.success("Document uploaded for verification.");
      reset();
      setFile(null);
      onOpenChange(false);
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) {
          reset();
          setFile(null);
        }
        onOpenChange(value);
      }}
    >
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Upload a document</DialogTitle>
          <DialogDescription>
            Add a vehicle document. Uploaded records are marked pending verification.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Vehicle</Label>
              <Select value={vehicleId} onValueChange={(value) => setValue("vehicleId", value, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>
                  {vehicles.map((vehicle) => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                      {vehicle.registrationNumber} · {vehicle.make} {vehicle.model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.vehicleId && <p className="text-xs text-destructive">{errors.vehicleId.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Document category</Label>
              <Select value={category} onValueChange={(value) => setValue("category", value, { shouldValidate: true })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DOCUMENT_CATEGORIES.map((item) => (
                    <SelectItem key={item.key} value={item.key}>{item.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Document number</Label>
            <Input placeholder="e.g. RW-12345" {...register("number")} />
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
          <FileDropzone file={file} onFile={setFile} onRemove={() => setFile(null)} hint="Attach the document (PDF, JPG, JPEG, PNG up to 10MB)" />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="accent" disabled={isSubmitting}>
              <UploadCloud className="h-4 w-4" /> {isSubmitting ? "Uploading…" : "Upload document"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
