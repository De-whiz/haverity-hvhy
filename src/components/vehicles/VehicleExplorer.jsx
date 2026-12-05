import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Car, Eye, FileText, MoreHorizontal, Plus, Search } from "lucide-react";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useUserData } from "@/hooks/useUserData";
import { useDebounce } from "@/hooks/useDebounce";
import { VEHICLE_TYPES } from "@/constants/documents";

const PAGE_SIZE = 8;

export function VehicleExplorer({ ownerId, basePath, documentBasePath }) {
  const navigate = useNavigate();
  const { vehicleStatus, vehicles, subscription, plan } = useUserData(ownerId);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 250);
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const rootPath = basePath.split("/").slice(0, -1).join("/");
  const subscriptionPath = `${rootPath}/subscription`;
  const isActive = subscription?.status === "active";
  const atLimit = plan ? vehicles.length >= plan.vehicleLimit : false;

  const filtered = useMemo(() => {
    const term = debouncedQuery.trim().toLowerCase();
    return vehicleStatus.filter((vehicle) => {
      const matchesTerm =
        !term ||
        vehicle.registrationNumber.toLowerCase().includes(term) ||
        vehicle.make.toLowerCase().includes(term) ||
        vehicle.model.toLowerCase().includes(term) ||
        vehicle.vin.toLowerCase().includes(term);
      const matchesType = type === "all" || vehicle.type === type;
      const matchesStatus = status === "all" || vehicle.overall === status;
      return matchesTerm && matchesType && matchesStatus;
    });
  }, [vehicleStatus, debouncedQuery, type, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function handleRegister() {
    if (!isActive) {
      toast.error("An active subscription is required to register vehicles.", {
        action: { label: "Manage plan", onClick: () => navigate(subscriptionPath) },
      });
      return;
    }
    if (atLimit) {
      toast.error("You have reached your plan's vehicle limit.", {
        description: "Upgrade your plan to register more vehicles.",
        action: { label: "Upgrade", onClick: () => navigate(subscriptionPath) },
      });
      return;
    }
    navigate(`${basePath}/register`);
  }

  function changeFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search registration, make, VIN…"
            className="pl-9"
            aria-label="Search vehicles"
          />
        </div>
        <div className="grid flex-1 grid-cols-2 gap-2">
          <Select value={type} onValueChange={(value) => changeFilter(setType, value)}>
            <SelectTrigger aria-label="Filter by vehicle type"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {VEHICLE_TYPES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={(value) => changeFilter(setStatus, value)}>
            <SelectTrigger aria-label="Filter by document status"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="valid">Valid</SelectItem>
              <SelectItem value="expiring">Expiring Soon</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="missing">No documents</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between gap-3">
          {plan && (
            <span className="text-xs text-muted-foreground">{vehicles.length} / {plan.vehicleLimit} vehicles</span>
          )}
          <Button variant="accent" onClick={handleRegister}>
            <Plus className="h-4 w-4" /> Register vehicle
          </Button>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Car}
          title={vehicles.length === 0 ? "No vehicles registered yet" : "No vehicles match your filters"}
          description={
            vehicles.length === 0
              ? "Register your first vehicle to begin tracking its documents and renewal dates."
              : "Try clearing the search or changing the filters."
          }
          action={<Button variant="accent" onClick={handleRegister}><Plus className="h-4 w-4" /> Register vehicle</Button>}
        />
      ) : (
        <>
          <Card className="hidden overflow-hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Documents</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.map((vehicle) => (
                  <TableRow key={vehicle.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Car className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-semibold text-navy">{vehicle.registrationNumber}</p>
                          <p className="text-xs text-muted-foreground">{vehicle.make} {vehicle.model} · {vehicle.colour}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{vehicle.type} · {vehicle.category}</TableCell>
                    <TableCell className="text-sm">{vehicle.year}</TableCell>
                    <TableCell className="text-sm">
                      <span className="font-medium text-navy">{vehicle.documentCount}</span>
                      <span className="text-muted-foreground"> tracked</span>
                    </TableCell>
                    <TableCell><StatusBadge status={vehicle.overall} /></TableCell>
                    <TableCell className="text-right">
                      <VehicleActions
                        onView={() => navigate(`${basePath}/${vehicle.id}`)}
                        onDocuments={() => navigate(`${documentBasePath}?q=${encodeURIComponent(vehicle.registrationNumber)}`)}
                        onExpiry={() => navigate(`${rootPath}/expiry-calendar`)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <div className="grid gap-3 md:hidden">
            {paged.map((vehicle) => (
              <Card key={vehicle.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-navy">{vehicle.registrationNumber}</p>
                    <p className="text-xs text-muted-foreground">{vehicle.make} {vehicle.model} · {vehicle.year}</p>
                  </div>
                  <StatusBadge status={vehicle.overall} />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{vehicle.type} · {vehicle.category}</span>
                  <span className="text-muted-foreground">{vehicle.documentCount} document(s)</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link to={`${basePath}/${vehicle.id}`}><Eye className="h-3.5 w-3.5" /> View</Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link to={`${documentBasePath}?q=${encodeURIComponent(vehicle.registrationNumber)}`}><FileText className="h-3.5 w-3.5" /> Documents</Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <Pagination page={currentPage} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

function VehicleActions({ onView, onDocuments, onExpiry }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Vehicle actions">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onView}><Eye /> Vehicle details</DropdownMenuItem>
        <DropdownMenuItem onClick={onDocuments}><FileText /> View documents</DropdownMenuItem>
        <DropdownMenuItem onClick={onExpiry}><Car /> Expiry monitor</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
