import { useState } from "react";
import { BellRing, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useSettingsStore } from "@/store/settingsStore";

const INTERVALS = [
  { value: 30, label: "30 days before expiry", description: "Early warning for renewals." },
  { value: 14, label: "14 days before expiry", description: "Recommended planning window." },
  { value: 7, label: "7 days before expiry", description: "One week reminder." },
  { value: 3, label: "3 days before expiry", description: "Urgent reminder." },
  { value: 0, label: "On the expiry date", description: "Final notification when the document lapses." },
];

export default function AdminReminderSettingsPage() {
  const thresholds = useSettingsStore((state) => state.thresholds);
  const reminderSettings = useSettingsStore((state) => state.reminderSettings);
  const setExpiringSoonDays = useSettingsStore((state) => state.setExpiringSoonDays);
  const toggleReminder = useSettingsStore((state) => state.toggleReminder);
  const resetSettings = useSettingsStore((state) => state.resetSettings);

  const [expiringDays, setExpiringDays] = useState(String(thresholds.expiringSoonDays));
  const [resetOpen, setResetOpen] = useState(false);

  const save = () => {
    const days = Math.min(Math.max(Number(expiringDays) || 1, 1), 120);
    setExpiringSoonDays(days);
    setExpiringDays(String(days));
    toast.success("Reminder settings saved");
  };

  const reset = () => {
    resetSettings();
    setExpiringDays("30");
    setResetOpen(false);
    toast.success("Reminder settings reset to defaults");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reminder settings"
        description="Configure when Haverity HVHY flags documents as expiring soon."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Expiring soon window</CardTitle>
              <CardDescription>Documents within this many days of expiry are marked as expiring soon.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="w-full space-y-2 sm:max-w-[200px]">
                  <Label htmlFor="expiring-days">Days before expiry</Label>
                  <Input
                    id="expiring-days"
                    type="number"
                    min="1"
                    max="120"
                    value={expiringDays}
                    onChange={(event) => setExpiringDays(event.target.value)}
                  />
                </div>
                <Button variant="accent" onClick={save}>
                  <Save className="h-4 w-4" /> Save window
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Currently set to {thresholds.expiringSoonDays} days. All dashboards and expiry views use this threshold.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Reminder intervals</CardTitle>
              <CardDescription>Choose which reminders are generated for account owners.</CardDescription>
            </CardHeader>
            <CardContent className="divide-y">
              {INTERVALS.map((interval) => (
                <div key={interval.value} className="flex items-center justify-between gap-4 py-3.5">
                  <div>
                    <p className="text-sm font-medium text-navy">{interval.label}</p>
                    <p className="text-xs text-muted-foreground">{interval.description}</p>
                  </div>
                  <Switch
                    checked={Boolean(reminderSettings[interval.value])}
                    onCheckedChange={() => toggleReminder(interval.value)}
                    aria-label={interval.label}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex justify-between gap-3">
            <Button variant="outline" onClick={() => setResetOpen(true)}>
              <RotateCcw className="h-4 w-4" /> Reset to defaults
            </Button>
            <Button variant="accent" onClick={save}>
              <Save className="h-4 w-4" /> Save changes
            </Button>
          </div>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BellRing className="h-4 w-4" /> How reminders work</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Haverity HVHY checks document expiry dates daily and surfaces reminders in each account notification centre.</p>
            <p>Email, SMS and WhatsApp reminders are delivered according to the notification preferences set for each account.</p>
            <p>Interval changes apply immediately to new reminders. Existing notifications are not removed.</p>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset reminder settings?"
        description="The expiring window, reminder intervals, document rules and maintenance content will return to their defaults."
        confirmLabel="Reset defaults"
        destructive
        onConfirm={reset}
      />
    </div>
  );
}
