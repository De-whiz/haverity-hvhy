import { PageHeader } from "@/components/common/PageHeader";
import { NotificationCentre } from "@/components/notifications/NotificationCentre";
import { useAuthStore } from "@/store/authStore";

export default function UserNotificationsPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Expiry reminders, verification updates and account messages."
      />
      <NotificationCentre userId={user?.id} settingsPath="/dashboard/settings" />
    </div>
  );
}
