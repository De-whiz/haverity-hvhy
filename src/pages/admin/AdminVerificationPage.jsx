import { useState } from "react";
import { AlertCircle, BadgeCheck, Check, FileCheck2, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useDataStore } from "@/store/dataStore";
import { adminService } from "@/services/adminService";
import { getExpiryStatus } from "@/utils/expiry";
import { formatDate, formatDateTime } from "@/utils/format";

const DECISION_META = {
  verified: { title: "Approve document", description: "This document will be marked as verified.", confirm: "Approve" },
  rejected: { title: "Reject document", description: "The owner will be notified that the document was rejected.", confirm: "Reject" },
  "correction-requested": { title: "Request correction", description: "The owner will be asked to correct and re-upload the document.", confirm: "Request correction" },
};

export default function AdminVerificationPage() {
  const documents = useDataStore((state) => state.documents);
  const users = useDataStore((state) => state.users);
  const vehicles = useDataStore((state) => state.vehicles);
  const verificationHistory = useDataStore((state) => state.verificationHistory);

  const [tab, setTab] = useState("pending");
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const userMap = Object.fromEntries(users.map((user) => [user.id, user]));
  const vehicleMap = Object.fromEntries(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const documentMap = Object.fromEntries(documents.map((document) => [document.id, document]));

  const matches = (document) => {
    const haystack = `${document.name} ${document.number} ${userMap[document.ownerId]?.companyName || ""} ${userMap[document.ownerId]?.fullName || ""} ${vehicleMap[document.vehicleId]?.registrationNumber || ""}`.toLowerCase();
    return !query || haystack.includes(query.toLowerCase());
  };

  const byStatus = (status) => documents.filter((document) => document.verificationStatus === status && matches(document));

  const openDecision = (document, decision) => {
    setTarget({ document, decision });
    setNote("");
  };

  const submit = async () => {
    if (!target) return;
    if (target.decision !== "verified" && note.trim().length < 5) {
      toast.error("Please add a short note explaining the decision.");
      return;
    }
    setBusy(true);
    try {
      await adminService.verifyDocument(target.document.id, target.decision, note.trim());
      toast.success(
        target.decision === "verified"
          ? "Document verified"
          : target.decision === "rejected"
            ? "Document rejected"
            : "Correction requested"
      );
      setTarget(null);
      setNote("");
    } catch {
      toast.error("Could not update the document. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const renderTable = (rows, actionable) => (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Document</TableHead>
            <TableHead>Owner</TableHead>
            <TableHead>Vehicle</TableHead>
            <TableHead>Expiry</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead>Status</TableHead>
            {actionable && <TableHead className="text-right">Review</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((document) => (
            <TableRow key={document.id}>
              <TableCell>
                <p className="font-medium text-navy">{document.name}</p>
                <p className="text-xs text-muted-foreground">{document.number}</p>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {userMap[document.ownerId]?.companyName || userMap[document.ownerId]?.fullName || "—"}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">{vehicleMap[document.vehicleId]?.registrationNumber || "—"}</TableCell>
              <TableCell>
                <p className="text-sm">{formatDate(document.expirationDate)}</p>
                <StatusBadge status={getExpiryStatus(document.expirationDate).key} className="mt-1" />
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">{formatDate(document.createdAt)}</TableCell>
              <TableCell><StatusBadge status={document.verificationStatus} /></TableCell>
              {actionable && (
                <TableCell>
                  <div className="flex justify-end gap-1.5">
                    <Button size="sm" variant="outline" className="text-success hover:text-success" title="Approve" onClick={() => openDecision(document, "verified")}>
                      <Check className="h-4 w-4" /> <span className="hidden xl:inline">Approve</span>
                    </Button>
                    <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" title="Reject" onClick={() => openDecision(document, "rejected")}>
                      <X className="h-4 w-4" /> <span className="hidden xl:inline">Reject</span>
                    </Button>
                    <Button size="sm" variant="outline" title="Request correction" onClick={() => openDecision(document, "correction-requested")}>
                      <AlertCircle className="h-4 w-4" /> <span className="hidden xl:inline">Correct</span>
                    </Button>
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={actionable ? 7 : 6} className="py-10 text-center text-sm text-muted-foreground">
                Nothing in this queue right now.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Document verification"
        description="Approve, reject or request corrections for uploaded documents."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending" value={documents.filter((document) => document.verificationStatus === "pending").length} icon={BadgeCheck} tone="warning" hint="Awaiting review" />
        <StatCard label="Corrections" value={documents.filter((document) => document.verificationStatus === "correction-requested").length} icon={AlertCircle} tone="warning" hint="Awaiting re-upload" />
        <StatCard label="Verified" value={documents.filter((document) => document.verificationStatus === "verified").length} icon={FileCheck2} tone="success" hint="Approved documents" />
        <StatCard label="Rejected" value={documents.filter((document) => document.verificationStatus === "rejected").length} icon={X} tone="danger" hint="Rejected documents" />
      </div>

      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Verification queue</CardTitle>
            <CardDescription>Work through each queue and leave a note where required.</CardDescription>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search document, owner or vehicle" className="pl-9" />
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4 flex h-auto flex-wrap justify-start gap-1">
              <TabsTrigger value="pending">Pending ({byStatus("pending").length})</TabsTrigger>
              <TabsTrigger value="correction-requested">Corrections ({byStatus("correction-requested").length})</TabsTrigger>
              <TabsTrigger value="rejected">Rejected ({byStatus("rejected").length})</TabsTrigger>
              <TabsTrigger value="verified">Verified ({byStatus("verified").length})</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
            <TabsContent value="pending">{renderTable(byStatus("pending"), true)}</TabsContent>
            <TabsContent value="correction-requested">{renderTable(byStatus("correction-requested"), true)}</TabsContent>
            <TabsContent value="rejected">{renderTable(byStatus("rejected"), true)}</TabsContent>
            <TabsContent value="verified">{renderTable(byStatus("verified"), false)}</TabsContent>
            <TabsContent value="history">
              {verificationHistory.length === 0 ? (
                <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                  No verification decisions have been made yet.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Document</TableHead>
                        <TableHead>Owner</TableHead>
                        <TableHead>Decision</TableHead>
                        <TableHead>Note</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {verificationHistory.map((entry) => {
                        const document = documentMap[entry.documentId];
                        return (
                          <TableRow key={entry.id}>
                            <TableCell className="font-medium text-navy">{document?.name || entry.documentId}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {document ? userMap[document.ownerId]?.companyName || userMap[document.ownerId]?.fullName : "—"}
                            </TableCell>
                            <TableCell><StatusBadge status={entry.decision} /></TableCell>
                            <TableCell className="max-w-xs text-sm text-muted-foreground">{entry.note || "—"}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">{formatDateTime(entry.at)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={Boolean(target)} onOpenChange={(open) => !open && setTarget(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{target ? DECISION_META[target.decision].title : ""}</DialogTitle>
            <DialogDescription>{target ? DECISION_META[target.decision].description : ""}</DialogDescription>
          </DialogHeader>
          {target && (
            <div className="space-y-4">
              <div className="rounded-lg border bg-muted/30 p-3 text-sm">
                <p className="font-medium text-navy">{target.document.name}</p>
                <p className="text-muted-foreground">
                  {target.document.number} · {userMap[target.document.ownerId]?.companyName || userMap[target.document.ownerId]?.fullName}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="verification-note">
                  Note {target.decision !== "verified" ? <span className="text-destructive">*</span> : <span className="text-muted-foreground">(optional)</span>}
                </Label>
                <Textarea
                  id="verification-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder={target.decision === "verified" ? "Optional note for the record" : "Explain what needs to change"}
                  rows={4}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setTarget(null)}>Cancel</Button>
            <Button
              variant={target?.decision === "rejected" ? "destructive" : "accent"}
              onClick={submit}
              disabled={busy || (target?.decision !== "verified" && note.trim().length < 5)}
            >
              {busy ? "Saving…" : target ? DECISION_META[target.decision].confirm : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
