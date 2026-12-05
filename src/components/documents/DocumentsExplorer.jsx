import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Download,
  FileText,
  MoreHorizontal,
  Plus,
  RefreshCcw,
  Search,
  Eye,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DocumentUploadDialog } from "./DocumentUploadDialog";
import { useUserData } from "@/hooks/useUserData";
import { useDebounce } from "@/hooks/useDebounce";
import { DOCUMENT_CATEGORY_MAP } from "@/constants/documents";
import { formatDate } from "@/utils/format";
import { daysLabel, daysRemaining } from "@/utils/expiry";
import { cn } from "@/utils/cn";

const PAGE_SIZE = 8;

export function DocumentsExplorer({ ownerId, basePath, subscriptionActive = true }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { documents, vehicles, subscription } = useUserData(ownerId);
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const debouncedQuery = useDebounce(query, 250);
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [vehicleFilter, setVehicleFilter] = useState("all");
  const [sort, setSort] = useState("expiry-asc");
  const [page, setPage] = useState(1);
  const [uploadOpen, setUploadOpen] = useState(false);

  const active = subscription ? subscription.status === "active" : subscriptionActive;
  const vehicleMap = useMemo(
    () => Object.fromEntries(vehicles.map((vehicle) => [vehicle.id, vehicle])),
    [vehicles]
  );

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, status, category, vehicleFilter, sort]);

  const filtered = useMemo(() => {
    const term = debouncedQuery.trim().toLowerCase();
    let list = documents.filter((document) => {
      const vehicle = vehicleMap[document.vehicleId];
      const matchesTerm =
        !term ||
        document.name.toLowerCase().includes(term) ||
        document.number.toLowerCase().includes(term) ||
        vehicle?.registrationNumber.toLowerCase().includes(term) ||
        vehicle?.make.toLowerCase().includes(term) ||
        vehicle?.model.toLowerCase().includes(term);
      const matchesStatus = status === "all" || document.expiry.key === status;
      const matchesCategory = category === "all" || document.category === category;
      const matchesVehicle = vehicleFilter === "all" || document.vehicleId === vehicleFilter;
      return matchesTerm && matchesStatus && matchesCategory && matchesVehicle;
    });
    list = [...list].sort((a, b) => {
      if (sort === "expiry-asc") return new Date(a.expirationDate) - new Date(b.expirationDate);
      if (sort === "expiry-desc") return new Date(b.expirationDate) - new Date(a.expirationDate);
      if (sort === "name-asc") return a.name.localeCompare(b.name);
      return b.name.localeCompare(a.name);
    });
    return list;
  }, [documents, vehicleMap, debouncedQuery, status, category, vehicleFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function updateQuery(value) {
    setQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value) next.set("q", value);
    else next.delete("q");
    setSearchParams(next, { replace: true });
  }

  function downloadDocument(document) {
    toast.success("Download ready", {
      description: `${document.fileName} is ready to download.`,
    });
  }

  function handleUploadClick() {
    if (!active) {
      toast.error("An active subscription is required to upload documents.", {
        description: "Your existing documents remain viewable.",
        action: { label: "Manage plan", onClick: () => navigate(basePath.replace(/\/(documents|fleet)$/, "/subscription")) },
      });
      return;
    }
    setUploadOpen(true);
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              placeholder="Search documents, numbers, vehicles…"
              className="pl-9"
              aria-label="Search documents"
            />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger aria-label="Filter by status"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="valid">Valid</SelectItem>
                <SelectItem value="expiring">Expiring Soon</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger aria-label="Filter by category"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {Object.values(DOCUMENT_CATEGORY_MAP).map((item) => (
                  <SelectItem key={item.key} value={item.key}>{item.shortLabel}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={vehicleFilter} onValueChange={setVehicleFilter}>
              <SelectTrigger aria-label="Filter by vehicle"><SelectValue placeholder="Vehicle" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All vehicles</SelectItem>
                {vehicles.map((vehicle) => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>{vehicle.registrationNumber}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger aria-label="Sort documents"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="expiry-asc">Expiry: soonest</SelectItem>
                <SelectItem value="expiry-desc">Expiry: latest</SelectItem>
                <SelectItem value="name-asc">Name: A–Z</SelectItem>
                <SelectItem value="name-desc">Name: Z–A</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="accent" onClick={handleUploadClick} className="shrink-0">
            <Plus className="h-4 w-4" /> Upload
          </Button>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No documents match your filters"
          description="Try clearing filters or upload a new vehicle document to start tracking expiry dates."
          action={<Button variant="accent" onClick={handleUploadClick}><Plus className="h-4 w-4" /> Upload document</Button>}
        />
      ) : (
        <>
          {/* Desktop table */}
          <Card className="hidden overflow-hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Number</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead>Remaining</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Verification</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.map((document) => {
                  const vehicle = vehicleMap[document.vehicleId];
                  const days = daysRemaining(document.expirationDate);
                  return (
                    <TableRow key={document.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <FileText className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="font-medium text-navy">{document.name}</p>
                            <p className="text-xs text-muted-foreground">{DOCUMENT_CATEGORY_MAP[document.category]?.shortLabel}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-medium text-navy">{vehicle?.registrationNumber || "—"}</p>
                        <p className="text-xs text-muted-foreground">{vehicle ? `${vehicle.make} ${vehicle.model}` : ""}</p>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{document.number}</TableCell>
                      <TableCell className="text-sm">{formatDate(document.expirationDate)}</TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "text-sm font-medium",
                            days < 0 ? "text-destructive" : days <= 30 ? "text-[#8a5a00]" : "text-success"
                          )}
                        >
                          {daysLabel(days)}
                        </span>
                      </TableCell>
                      <TableCell><StatusBadge status={document.expiry.key} /></TableCell>
                      <TableCell><StatusBadge status={document.verificationStatus} /></TableCell>
                      <TableCell className="text-right">
                        <RowActions
                          onView={() => navigate(`${basePath}/${document.id}`)}
                          onDownload={() => downloadDocument(document)}
                          onRenew={() => navigate(`${basePath}/${document.id}?renew=1`)}
                          disabled={!active}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile cards */}
          <div className="grid gap-3 md:hidden">
            {paged.map((document) => {
              const vehicle = vehicleMap[document.vehicleId];
              const days = daysRemaining(document.expirationDate);
              return (
                <Card key={document.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy">{document.name}</p>
                      <p className="text-xs text-muted-foreground">{vehicle?.registrationNumber} · {vehicle?.make} {vehicle?.model}</p>
                    </div>
                    <StatusBadge status={document.expiry.key} />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Number</span><p className="font-medium text-navy">{document.number}</p></div>
                    <div><span className="text-muted-foreground">Expiry</span><p className="font-medium text-navy">{formatDate(document.expirationDate)}</p></div>
                    <div><span className="text-muted-foreground">Remaining</span><p className={cn("font-medium", days < 0 ? "text-destructive" : days <= 30 ? "text-[#8a5a00]" : "text-success")}>{daysLabel(days)}</p></div>
                    <div><span className="text-muted-foreground">Verification</span><p><StatusBadge status={document.verificationStatus} /></p></div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => navigate(`${basePath}/${document.id}`)}><Eye className="h-3.5 w-3.5" /> View</Button>
                    <Button size="sm" variant="outline" onClick={() => downloadDocument(document)}><Download className="h-3.5 w-3.5" /> Download</Button>
                    <Button size="sm" variant="accent" onClick={() => navigate(`${basePath}/${document.id}?renew=1`)} disabled={!active}><RefreshCcw className="h-3.5 w-3.5" /> Renew</Button>
                  </div>
                </Card>
              );
            })}
          </div>

          <Pagination page={currentPage} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
        </>
      )}

      <DocumentUploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        ownerId={ownerId}
        vehicles={vehicles}
      />
    </div>
  );
}

function RowActions({ onView, onDownload, onRenew, disabled }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Document actions">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onView}><Eye /> View details</DropdownMenuItem>
        <DropdownMenuItem onClick={onDownload}><Download /> Download</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onRenew} disabled={disabled}><RefreshCcw /> Renew document</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
