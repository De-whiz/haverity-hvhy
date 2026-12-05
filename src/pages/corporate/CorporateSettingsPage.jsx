import { PageHeader } from "@/components/common/PageHeader";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { useAuthStore } from "@/store/authStore";

export default function CorporateSettingsPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage company details, personal profile and notification preferences."
      />
      <SettingsPanel user={user} showCompany />
    </div>
  );
}
