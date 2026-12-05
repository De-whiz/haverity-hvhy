import { Toaster as SonnerToaster } from "sonner";
import { CheckCircle2, Info, AlertTriangle, XCircle } from "lucide-react";

export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      richColors
      closeButton
      icons={{
        success: <CheckCircle2 className="h-4 w-4" />,
        info: <Info className="h-4 w-4" />,
        warning: <AlertTriangle className="h-4 w-4" />,
        error: <XCircle className="h-4 w-4" />,
      }}
      toastOptions={{
        classNames: {
          toast: "font-sans rounded-lg border-border shadow-lift",
        },
      }}
    />
  );
}
