import { Database } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader } from "@/components/common/PageHeader";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { useAuthStore } from "@/store/authStore";

export default function AdminSettingsPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Administrator profile, preferences and platform information."
      />

      <SettingsPanel user={user} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Database className="h-4 w-4" /> Platform information</CardTitle>
          <CardDescription>Application and version details.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y text-sm">
          <div className="flex items-center justify-between py-3">
            <span className="text-muted-foreground">Application</span>
            <span className="font-medium text-navy">Haverity HVHY</span>
          </div>
          <div className="flex items-center justify-between py-3">
            <span className="text-muted-foreground">Version</span>
            <span className="font-medium text-navy">1.0.0</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
