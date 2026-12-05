import { PageHeader } from "@/components/common/PageHeader";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { useAuthStore } from "@/store/authStore";

export default function UserSettingsPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your profile, notification channels and account security."
      />
      <SettingsPanel user={user} />
    </div>
  );
}
