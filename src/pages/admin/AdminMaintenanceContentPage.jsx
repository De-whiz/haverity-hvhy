import { useState } from "react";
import { Plus, Trash2, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useSettingsStore } from "@/store/settingsStore";
import { useDataStore } from "@/store/dataStore";

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminMaintenanceContentPage() {
  const maintenanceTypes = useSettingsStore((state) => state.maintenanceTypes);
  const addMaintenanceType = useSettingsStore((state) => state.addMaintenanceType);
  const removeMaintenanceType = useSettingsStore((state) => state.removeMaintenanceType);
  const maintenance = useDataStore((state) => state.maintenance);

  const [label, setLabel] = useState("");
  const [removeTarget, setRemoveTarget] = useState(null);

  const add = () => {
    const trimmed = label.trim();
    if (!trimmed) {
      toast.error("Enter a maintenance type name.");
      return;
    }
    const key = slugify(trimmed);
    if (!key) {
      toast.error("Enter a valid maintenance type name.");
      return;
    }
    if (maintenanceTypes.some((type) => type.key === key || type.label.toLowerCase() === trimmed.toLowerCase())) {
      toast.error("That maintenance type already exists.");
      return;
    }
    addMaintenanceType({ key, label: trimmed });
    setLabel("");
    toast.success("Maintenance type added");
  };

  const confirmRemove = () => {
    if (!removeTarget) return;
    removeMaintenanceType(removeTarget.key);
    toast.success("Maintenance type removed");
    setRemoveTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maintenance content"
        description="Manage the maintenance types available when account owners log service records."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Maintenance types" value={maintenanceTypes.length} icon={Wrench} hint="Available in the form" />
        <StatCard label="Recorded services" value={maintenance.length} icon={Wrench} hint="Across all accounts" />
        <StatCard label="In use" value={new Set(maintenance.map((record) => record.type)).size} icon={Wrench} tone="success" hint="Types with records" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Maintenance types</CardTitle>
            <CardDescription>Types shown in the maintenance log form.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Label</TableHead>
                    <TableHead>Key</TableHead>
                    <TableHead>Records</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {maintenanceTypes.map((type) => (
                    <TableRow key={type.key}>
                      <TableCell className="font-medium text-navy">{type.label}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{type.key}</TableCell>
                      <TableCell>{maintenance.filter((record) => record.type === type.key).length}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" aria-label={`Remove ${type.label}`} onClick={() => setRemoveTarget(type)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Add maintenance type</CardTitle>
            <CardDescription>New types become available immediately.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="maintenance-label">Type name</Label>
              <Input
                id="maintenance-label"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                placeholder="e.g. Brake inspection"
                onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), add())}
              />
            </div>
            <Button variant="accent" className="w-full" onClick={add}>
              <Plus className="h-4 w-4" /> Add type
            </Button>
            <p className="text-xs text-muted-foreground">
              Removing a type does not delete existing records; their labels fall back to the stored key.
            </p>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title="Remove maintenance type?"
        description={`"${removeTarget?.label}" will no longer appear when logging maintenance. Existing records are kept.`}
        confirmLabel="Remove type"
        destructive
        onConfirm={confirmRemove}
      />
    </div>
  );
}
