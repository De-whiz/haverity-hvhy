import { PageHeader } from "@/components/common/PageHeader";
import { NotificationCentre } from "@/components/notifications/NotificationCentre";
import { useAuthStore } from "@/store/authStore";

export default function CorporateNotificationsPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Fleet notifications"
        description="Expiry reminders, verification updates and account messages."
      />
      <NotificationCentre userId={user?.id} settingsPath="/corporate/settings" />
    </div>
  );
}
