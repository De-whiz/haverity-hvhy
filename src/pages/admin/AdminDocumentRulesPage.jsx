import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useSettingsStore } from "@/store/settingsStore";
import { DOCUMENT_CATEGORIES, DOCUMENT_CATEGORY_MAP, VEHICLE_TYPES } from "@/constants/documents";
import { titleCase } from "@/utils/format";

export default function AdminDocumentRulesPage() {
  const documentRules = useSettingsStore((state) => state.documentRules);
  const setDocumentRule = useSettingsStore((state) => state.setDocumentRule);
  const removeDocumentRuleCategory = useSettingsStore((state) => state.removeDocumentRuleCategory);

  const [category, setCategory] = useState("roadworthiness");
  const [vehicleType, setVehicleType] = useState("Private");
  const [months, setMonths] = useState("12");
  const [removeCategory, setRemoveCategory] = useState(null);

  const configured = Object.entries(documentRules);
  const ruleCount = configured.reduce((total, [, rules]) => total + Object.keys(rules).length, 0);

  const save = () => {
    const value = Number(months);
    if (!category || !vehicleType || !Number.isFinite(value) || value <= 0) {
      toast.error("Choose a category and vehicle type, and enter a valid number of months.");
      return;
    }
    setDocumentRule(category, vehicleType, Math.round(value));
    toast.success("Document validity rule saved");
  };

  const confirmRemove = () => {
    if (!removeCategory) return;
    removeDocumentRuleCategory(removeCategory);
    toast.success("Document rule removed");
    setRemoveCategory(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Document rules"
        description="Configure default validity periods used when uploading documents."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Configured categories" value={configured.length} icon={Save} hint={`${DOCUMENT_CATEGORIES.length} available categories`} />
        <StatCard label="Validity rules" value={ruleCount} icon={Plus} hint="Across vehicle types" />
        <StatCard label="Unconfigured" value={DOCUMENT_CATEGORIES.length - configured.length} icon={Trash2} tone="warning" hint="No default validity set" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Validity rules</CardTitle>
            <CardDescription>Default document duration in months by category and vehicle type.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document category</TableHead>
                    {VEHICLE_TYPES.map((type) => <TableHead key={type}>{type}</TableHead>)}
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {DOCUMENT_CATEGORIES.map((item) => {
                    const rules = documentRules[item.key];
                    return (
                      <TableRow key={item.key}>
                        <TableCell>
                          <p className="font-medium text-navy">{item.label}</p>
                          <p className="text-xs text-muted-foreground">{item.description}</p>
                        </TableCell>
                        {VEHICLE_TYPES.map((type) => (
                          <TableCell key={type} className="text-sm">
                            {rules?.[type] ? `${rules[type]} months` : <span className="text-muted-foreground">Not set</span>}
                          </TableCell>
                        ))}
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove ${item.label} rules`}
                            disabled={!rules}
                            onClick={() => setRemoveCategory(item.key)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Categories without a rule allow the account owner to enter their own validity period during upload.
            </p>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Add or update a rule</CardTitle>
            <CardDescription>Rules apply to new uploads and renewals.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Document category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DOCUMENT_CATEGORIES.map((item) => (
                    <SelectItem key={item.key} value={item.key}>{item.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Vehicle type</Label>
              <Select value={vehicleType} onValueChange={setVehicleType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {VEHICLE_TYPES.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rule-months">Validity (months)</Label>
              <Input id="rule-months" type="number" min="1" max="120" value={months} onChange={(event) => setMonths(event.target.value)} />
            </div>
            <Button variant="accent" className="w-full" onClick={save}>
              <Save className="h-4 w-4" /> Save rule
            </Button>
            {documentRules[category] && (
              <p className="text-xs text-muted-foreground">
                Current: {Object.entries(documentRules[category]).map(([type, value]) => `${titleCase(type)} ${value} months`).join(" · ")}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(removeCategory)}
        onOpenChange={(open) => !open && setRemoveCategory(null)}
        title="Remove document rules?"
        description={`Default validity for ${removeCategory ? DOCUMENT_CATEGORY_MAP[removeCategory]?.label : "this category"} will be cleared.`}
        confirmLabel="Remove rules"
        destructive
        onConfirm={confirmRemove}
      />
    </div>
  );
}
