import { PageHeader } from "@/components/common/PageHeader";
import { ExpiryMonitor } from "@/components/documents/ExpiryMonitor";
import { useAuthStore } from "@/store/authStore";

export default function UserExpiryCalendarPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Expiry calendar"
        description="See which documents expire soon across lists, buckets and a monthly calendar."
      />
      <ExpiryMonitor ownerId={user?.id} basePath="/dashboard/documents" />
    </div>
  );
}
