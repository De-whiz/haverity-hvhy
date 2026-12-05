import { PageHeader } from "@/components/common/PageHeader";
import { ExpiryMonitor } from "@/components/documents/ExpiryMonitor";
import { useAuthStore } from "@/store/authStore";

export default function CorporateExpiryCalendarPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Fleet expiry calendar"
        description="Monitor document expiries across the fleet by bucket, list or month."
      />
      <ExpiryMonitor ownerId={user?.id} basePath="/corporate/documents" />
    </div>
  );
}
