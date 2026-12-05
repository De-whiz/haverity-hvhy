import { useRef, useState } from "react";
import { FileText, Image as ImageIcon, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DOCUMENT_FILE_ACCEPT, DOCUMENT_FILE_TYPES } from "@/constants/documents";
import { formatFileSize } from "@/utils/format";
import { cn } from "@/utils/cn";

export function FileDropzone({
  file,
  onFile,
  onRemove,
  accept = DOCUMENT_FILE_ACCEPT,
  maxSizeMb = 10,
  label = "Drag and drop your document here",
  hint = "PDF, JPG, JPEG or PNG up to 10MB",
  disabled = false,
  className,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function validateAndSet(candidate) {
    if (!candidate) return;
    const allowed = DOCUMENT_FILE_TYPES.includes(candidate.type) || /\.(pdf|jpe?g|png)$/i.test(candidate.name);
    if (!allowed) {
      toast.error("Unsupported file type. Please upload a PDF, JPG, JPEG or PNG.");
      return;
    }
    if (candidate.size > maxSizeMb * 1024 * 1024) {
      toast.error(`File is too large. Maximum size is ${maxSizeMb}MB.`);
      return;
    }
    onFile?.(candidate);
  }

  if (file) {
    const isImage = file.type?.startsWith("image/");
    return (
      <div className={cn("flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-4", className)}>
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {isImage ? <ImageIcon className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-navy">{file.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatFileSize(file.size)} · {isImage ? "Image" : "PDF document"}
          </p>
        </div>
        <Button type="button" variant="ghost" size="icon-sm" onClick={onRemove} aria-label="Remove file">
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
        dragging ? "border-accent bg-accent/5" : "border-border bg-muted/20 hover:border-primary/40",
        disabled && "pointer-events-none opacity-60",
        className
      )}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        validateAndSet(event.dataTransfer.files?.[0]);
      }}
    >
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <UploadCloud className="h-6 w-6" />
      </span>
      <p className="text-sm font-medium text-navy">{label}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-4"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
      >
        Browse files
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event) => validateAndSet(event.target.files?.[0])}
      />
    </div>
  );
}
