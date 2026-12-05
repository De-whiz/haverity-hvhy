import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, CameraOff, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/common/Alert";

const READER_ID = "hvhy-qr-reader";

export function QrScanner({ onScan }) {
  const scannerRef = useRef(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState("");

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, []);

  async function stopScanner() {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // Ignore stop errors when the camera was never fully started.
      }
      scannerRef.current = null;
    }
  }

  async function startScanner() {
    setError("");
    setResult("");
    setStatus("starting");
    try {
      const scanner = new Html5Qrcode(READER_ID);
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          setResult(decodedText);
          setStatus("success");
          await stopScanner();
          onScan?.(decodedText);
        },
        () => {
          // Per-frame decode failures are expected while aiming the camera.
        }
      );
      setStatus("scanning");
    } catch (err) {
      const message = String(err?.message || err || "");
      if (/NotAllowed|Permission|denied/i.test(message)) {
        setError("Camera permission was denied. Allow camera access in your browser settings, or enter the vehicle details manually.");
      } else if (/NotFound|Requested device not found|no camera/i.test(message)) {
        setError("No camera was found on this device. You can enter the vehicle details manually instead.");
      } else {
        setError("The camera could not be started. You can enter the vehicle details manually instead.");
      }
      setStatus("error");
      await stopScanner();
    }
  }

  async function handleStop() {
    await stopScanner();
    setStatus("idle");
  }

  return (
    <div className="space-y-3">
      <div
        id={READER_ID}
        className={`relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-xl border border-border bg-navy/5 ${
          status === "scanning" || status === "starting" ? "" : "border-dashed"
        }`}
      >
        {status !== "scanning" && status !== "starting" && (
          <div className="flex flex-col items-center gap-2 p-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ScanLine className="h-6 w-6" />
            </span>
            <p className="text-sm font-medium text-navy">Scan a vehicle QR code</p>
            <p className="max-w-sm text-xs text-muted-foreground">
              Use your device camera to scan a registration QR code. If a camera is unavailable, continue manually.
            </p>
          </div>
        )}
      </div>

      {error && (
        <Alert variant="danger">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
        <Alert variant="success">
          <AlertDescription className="break-all">
            Scanned: {result}
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap gap-2">
        {status === "scanning" ? (
          <Button type="button" variant="outline" onClick={handleStop}>
            <CameraOff className="h-4 w-4" /> Stop camera
          </Button>
        ) : (
          <Button type="button" variant="accent" onClick={startScanner} disabled={status === "starting"}>
            <Camera className="h-4 w-4" /> {status === "starting" ? "Starting camera…" : status === "success" ? "Scan again" : "Start camera"}
          </Button>
        )}
      </div>
    </div>
  );
}
