import { useMemo, useState } from "react";
import { AlertTriangle, Car, Check, Eye, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { InfoRow } from "@/components/common/InfoRow";
import { useDataStore } from "@/store/dataStore";
import { getExpiryStatus } from "@/utils/expiry";
import { formatDate, formatRelative, titleCase } from "@/utils/format";

function worstStatus(documents) {
  if (!documents.length) return "missing";
  const keys = documents.map((document) => getExpiryStatus(document.expirationDate).key);
  if (keys.includes("expired")) return "expired";
  if (keys.includes("expiring")) return "expiring";
  return "valid";
}

export default function AdminVehiclesPage() {
  const vehicles = useDataStore((state) => state.vehicles);
  const documents = useDataStore((state) => state.documents);
  const users = useDataStore((state) => state.users);
  const corrections = useDataStore((state) => state.corrections);
  const updateCorrection = useDataStore((state) => state.updateCorrection);
  const updateVehicle = useDataStore((state) => state.updateVehicle);

  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [risk, setRisk] = useState("all");
  const [selected, setSelected] = useState(null);

  const userMap = Object.fromEntries(users.map((user) => [user.id, user]));
  const vehicleTypes = [...new Set(vehicles.map((vehicle) => vehicle.type))];
  const pendingCorrections = corrections.filter((request) => request.status === "pending");

  const withDocs = useMemo(
    () =>
      vehicles.map((vehicle) => ({
        vehicle,
        docs: documents.filter((document) => document.vehicleId === vehicle.id),
      })),
    [vehicles, documents]
  );

  const filtered = withDocs.filter(({ vehicle, docs }) => {
    const owner = userMap[vehicle.ownerId];
    const haystack = `${vehicle.registrationNumber} ${vehicle.make} ${vehicle.model} ${owner?.companyName || ""} ${owner?.fullName || ""}`.toLowerCase();
    if (query && !haystack.includes(query.toLowerCase())) return false;
    if (type !== "all" && vehicle.type !== type) return false;
    if (risk !== "all" && worstStatus(docs) !== risk) return false;
    return true;
  });

  const resolveCorrection = (request, decision) => {
    updateCorrection(request.id, { status: decision, resolvedAt: new Date().toISOString() });
    if (decision === "approved") {
      const field = request.field.toLowerCase();
      if (field === "colour" || field === "color") updateVehicle(request.vehicleId, { colour: request.requestedValue });
      if (field === "model") updateVehicle(request.vehicleId, { model: request.requestedValue });
      if (field === "year") updateVehicle(request.vehicleId, { year: Number(request.requestedValue) });
    }
    toast.success(decision === "approved" ? "Correction approved" : "Correction rejected");
  };

  const selectedDocs = selected ? documents.filter((document) => document.vehicleId === selected.id) : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vehicles"
        description="All registered vehicles, document health and correction requests."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total vehicles" value={vehicles.length} icon={Car} hint="Across all accounts" />
        <StatCard label="Expiring soon" value={withDocs.filter(({ docs }) => worstStatus(docs) === "expiring").length} icon={AlertTriangle} tone="warning" hint="Require attention" />
        <StatCard label="Expired" value={withDocs.filter(({ docs }) => worstStatus(docs) === "expired").length} icon={AlertTriangle} tone="danger" hint="Non-compliant vehicles" />
        <StatCard label="Correction requests" value={pendingCorrections.length} icon={AlertTriangle} tone="warning" hint="Awaiting review" />
      </div>

      {pendingCorrections.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending correction requests</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {pendingCorrections.map((request) => {
                const vehicle = vehicles.find((item) => item.id === request.vehicleId);
                return (
                  <li key={request.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-medium text-navy">
                        {vehicle?.registrationNumber || "Vehicle"} · {request.field}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {request.currentValue} → <span className="font-medium text-navy">{request.requestedValue}</span> · {request.reason}
                      </p>
                      <p className="text-[11px] text-muted-foreground">{formatRelative(request.createdAt)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => resolveCorrection(request, "rejected")}>
                        <X className="h-4 w-4" /> Reject
                      </Button>
                      <Button size="sm" variant="accent" onClick={() => resolveCorrection(request, "approved")}>
                        <Check className="h-4 w-4" /> Approve
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search registration, make, model or owner" className="pl-9" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="w-[150px]"><SelectValue placeholder="Vehicle type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  {vehicleTypes.map((item) => <SelectItem key={item} value={item}>{titleCase(item)}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={risk} onValueChange={setRisk}>
                <SelectTrigger className="w-[150px]"><SelectValue placeholder="Document health" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All health</SelectItem>
                  <SelectItem value="valid">Valid</SelectItem>
                  <SelectItem value="expiring">Expiring soon</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="missing">No documents</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Documents</TableHead>
                  <TableHead>Health</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(({ vehicle, docs }) => {
                  const owner = userMap[vehicle.ownerId];
                  return (
                    <TableRow key={vehicle.id}>
                      <TableCell>
                        <p className="font-medium text-navy">{vehicle.registrationNumber}</p>
                        <p className="text-xs text-muted-foreground">{vehicle.make} {vehicle.model}</p>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{owner?.companyName || owner?.fullName || "—"}</TableCell>
                      <TableCell className="capitalize text-muted-foreground">{vehicle.type}</TableCell>
                      <TableCell>{vehicle.year}</TableCell>
                      <TableCell>{docs.length}</TableCell>
                      <TableCell><StatusBadge status={worstStatus(docs)} /></TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => setSelected(vehicle)}>
                          <Eye className="h-4 w-4" /> View
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                      No vehicles match your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selected?.registrationNumber}</DialogTitle>
            <DialogDescription>{selected?.make} {selected?.model} · {selected?.year}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="divide-y">
                <InfoRow label="Owner" value={userMap[selected.ownerId]?.companyName || userMap[selected.ownerId]?.fullName} />
                <InfoRow label="Type" value={titleCase(selected.type)} />
                <InfoRow label="Category" value={titleCase(selected.category)} />
                <InfoRow label="Colour" value={selected.colour} />
                <InfoRow label="VIN" value={selected.vin} />
                <InfoRow label="Engine number" value={selected.engineNumber} />
                <InfoRow label="Registered" value={formatDate(selected.createdAt)} />
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold text-navy">Documents ({selectedDocs.length})</p>
                {selectedDocs.length === 0 ? (
                  <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No documents uploaded for this vehicle.</p>
                ) : (
                  <div className="overflow-hidden rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Document</TableHead>
                          <TableHead>Number</TableHead>
                          <TableHead>Expiry</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedDocs.map((document) => (
                          <TableRow key={document.id}>
                            <TableCell className="font-medium text-navy">{document.name}</TableCell>
                            <TableCell className="text-muted-foreground">{document.number}</TableCell>
                            <TableCell>{formatDate(document.expirationDate)}</TableCell>
                            <TableCell><StatusBadge status={getExpiryStatus(document.expirationDate).key} /></TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
