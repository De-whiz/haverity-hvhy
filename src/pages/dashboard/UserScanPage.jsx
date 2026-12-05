import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Car, ExternalLink, FileText, ScanLine } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { QrScanner } from "@/components/vehicles/QrScanner";
import { Alert, AlertDescription } from "@/components/common/Alert";
import { useAuthStore } from "@/store/authStore";
import { useUserData } from "@/hooks/useUserData";
import { formatDate } from "@/utils/format";

export default function UserScanPage() {
  const user = useAuthStore((state) => state.user);
  const { vehicles, documents } = useUserData(user?.id);
  const [scan, setScan] = useState("");

  const match = useMemo(() => {
    if (!scan) return null;
    let parsed = null;
    try {
      parsed = JSON.parse(scan);
    } catch {
      parsed = null;
    }

    const raw = scan.trim().toLowerCase();

    if (parsed?.vehicleId) {
      const vehicle = vehicles.find((item) => item.id === parsed.vehicleId);
      if (vehicle) return { vehicle, document: null };
    }
    if (parsed?.documentId) {
      const document = documents.find((item) => item.id === parsed.documentId);
      if (document) {
        return { document, vehicle: vehicles.find((item) => item.id === document.vehicleId) };
      }
    }

    const registrationCandidates = [
      parsed?.registrationNumber,
      parsed?.registration_number,
      parsed?.reg,
      parsed?.vehicleRegistration,
    ]
      .filter(Boolean)
      .map((value) => String(value).toLowerCase());

    const vehicle = vehicles.find(
      (item) =>
        registrationCandidates.includes(item.registrationNumber.toLowerCase()) ||
        raw.includes(item.registrationNumber.toLowerCase())
    );
    const document = documents.find(
      (item) => item.number.toLowerCase() === raw || item.id === scan.trim()
    );

    return {
      vehicle: vehicle || (document ? vehicles.find((item) => item.id === document.vehicleId) : null),
      document: document || null,
    };
  }, [scan, vehicles, documents]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="QR scanner"
        description="Scan a vehicle or document QR code to jump straight to the matching record."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ScanLine className="h-4 w-4" /> Camera scanner</CardTitle>
            <CardDescription>Camera access is requested only when you start scanning.</CardDescription>
          </CardHeader>
          <CardContent>
            <QrScanner onScan={setScan} />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Scan result</CardTitle>
              <CardDescription>We attempt to match scanned data to your records.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!scan ? (
                <p className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center text-sm text-muted-foreground">
                  Start the camera or scan a QR code to see the matched vehicle or document.
                </p>
              ) : (
                <>
                  <Alert variant="info">
                    <AlertDescription className="break-all">
                      <span className="font-medium">Scanned:</span> {scan}
                    </AlertDescription>
                  </Alert>

                  {match?.vehicle && (
                    <Link
                      to={`/dashboard/vehicles/${match.vehicle.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border p-4 transition-colors hover:border-primary/40"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Car className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="font-semibold text-navy">{match.vehicle.registrationNumber}</p>
                          <p className="text-xs text-muted-foreground">{match.vehicle.make} {match.vehicle.model} · {match.vehicle.year}</p>
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  )}

                  {match?.document && (
                    <Link
                      to={`/dashboard/documents/${match.document.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border p-4 transition-colors hover:border-primary/40"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                          <FileText className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="font-semibold text-navy">{match.document.name}</p>
                          <p className="text-xs text-muted-foreground">{match.document.number} · expires {formatDate(match.document.expirationDate)}</p>
                        </div>
                      </div>
                      <StatusBadge status={match.document.verificationStatus} />
                    </Link>
                  )}

                  {!match?.vehicle && !match?.document && (
                    <div className="rounded-xl border border-warning/40 bg-warning/5 p-4">
                      <p className="flex items-center gap-2 font-medium text-navy">
                        <AlertTriangle className="h-4 w-4 text-[#8a5a00]" /> No matching record found
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        The QR code may contain a URL, partial data or belong to a vehicle not on your account. You can
                        register the vehicle or search your documents.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button asChild size="sm" variant="accent">
                          <Link to="/dashboard/vehicles/register">Register vehicle</Link>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                          <Link to={`/dashboard/documents?q=${encodeURIComponent(scan)}`}>Search documents</Link>
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>How scanning works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• QR codes may contain a registration number, document number, JSON or a URL.</p>
              <p>• If the data cannot be matched, enter details manually or upload the document.</p>
              <p>• Camera access may be blocked by your browser; use the manual fallbacks instead.</p>
              <p>• Scans are processed privately and are not uploaded to a server.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
