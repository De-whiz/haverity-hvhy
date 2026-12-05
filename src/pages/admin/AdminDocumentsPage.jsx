import { useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, FileText, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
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
import { formatDate, formatDateTime, titleCase } from "@/utils/format";

export default function AdminDocumentsPage() {
  const documents = useDataStore((state) => state.documents);
  const users = useDataStore((state) => state.users);
  const vehicles = useDataStore((state) => state.vehicles);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [expiry, setExpiry] = useState("all");
  const [verification, setVerification] = useState("all");
  const [selected, setSelected] = useState(null);

  const userMap = Object.fromEntries(users.map((user) => [user.id, user]));
  const vehicleMap = Object.fromEntries(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const categories = [...new Set(documents.map((document) => document.category))];

  const filtered = documents.filter((document) => {
    const owner = userMap[document.ownerId];
    const vehicle = vehicleMap[document.vehicleId];
    const haystack = `${document.name} ${document.number} ${owner?.companyName || ""} ${owner?.fullName || ""} ${vehicle?.registrationNumber || ""}`.toLowerCase();
    if (query && !haystack.includes(query.toLowerCase())) return false;
    if (category !== "all" && document.category !== category) return false;
    if (expiry !== "all" && getExpiryStatus(document.expirationDate).key !== expiry) return false;
    if (verification !== "all" && document.verificationStatus !== verification) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        description="Every uploaded document across all vehicles and accounts."
        actions={
          <Button asChild variant="accent">
            <Link to="/admin/verification"><BadgeCheck className="h-4 w-4" /> Verification queue</Link>
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total documents" value={documents.length} icon={FileText} hint="Across all accounts" />
        <StatCard label="Pending verification" value={documents.filter((document) => document.verificationStatus === "pending").length} icon={BadgeCheck} tone="warning" hint="Awaiting review" />
        <StatCard label="Expiring soon" value={documents.filter((document) => getExpiryStatus(document.expirationDate).key === "expiring").length} icon={FileText} tone="warning" hint="Within reminder window" />
        <StatCard label="Expired" value={documents.filter((document) => getExpiryStatus(document.expirationDate).key === "expired").length} icon={FileText} tone="danger" hint="Require renewal" />
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative w-full xl:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search document, number, owner or vehicle" className="pl-9" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-[160px]"><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {categories.map((item) => <SelectItem key={item} value={item}>{titleCase(item)}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={expiry} onValueChange={setExpiry}>
                <SelectTrigger className="w-[150px]"><SelectValue placeholder="Expiry" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All expiry</SelectItem>
                  <SelectItem value="valid">Valid</SelectItem>
                  <SelectItem value="expiring">Expiring soon</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
              <Select value={verification} onValueChange={setVerification}>
                <SelectTrigger className="w-[180px]"><SelectValue placeholder="Verification" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All verification</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="correction-requested">Correction requested</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead>Verification</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((document) => {
                  const owner = userMap[document.ownerId];
                  const vehicle = vehicleMap[document.vehicleId];
                  return (
                    <TableRow key={document.id}>
                      <TableCell>
                        <p className="font-medium text-navy">{document.name}</p>
                        <p className="text-xs text-muted-foreground">{document.number}</p>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{vehicle?.registrationNumber || "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{owner?.companyName || owner?.fullName || "—"}</TableCell>
                      <TableCell className="capitalize text-muted-foreground">{document.category}</TableCell>
                      <TableCell>
                        <p className="text-sm">{formatDate(document.expirationDate)}</p>
                        <StatusBadge status={getExpiryStatus(document.expirationDate).key} className="mt-1" />
                      </TableCell>
                      <TableCell><StatusBadge status={document.verificationStatus} /></TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => setSelected(document)}>View</Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                      No documents match your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selected?.name}</DialogTitle>
            <DialogDescription>{selected?.number}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="divide-y">
                <InfoRow label="Owner" value={userMap[selected.ownerId]?.companyName || userMap[selected.ownerId]?.fullName} />
                <InfoRow label="Vehicle" value={vehicleMap[selected.vehicleId]?.registrationNumber} />
                <InfoRow label="Category" value={titleCase(selected.category)} />
                <InfoRow label="Issuing authority" value={selected.issuingAuthority} />
                <InfoRow label="Issued" value={formatDate(selected.issueDate)} />
                <InfoRow label="Expires" value={formatDate(selected.expirationDate)} />
                <InfoRow label="Expiry status"><StatusBadge status={getExpiryStatus(selected.expirationDate).key} /></InfoRow>
                <InfoRow label="Verification"><StatusBadge status={selected.verificationStatus} /></InfoRow>
                <InfoRow label="Uploaded" value={formatDateTime(selected.createdAt)} />
                {selected.notes && <InfoRow label="Notes" value={selected.notes} />}
              </div>
              {selected.verificationStatus !== "verified" && (
                <Button asChild variant="accent" className="w-full">
                  <Link to="/admin/verification"><BadgeCheck className="h-4 w-4" /> Go to verification queue</Link>
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
