import { PageHeader } from "@/components/common/PageHeader";
import { SubscriptionManager } from "@/components/subscriptions/SubscriptionManager";
import { useAuthStore } from "@/store/authStore";

export default function CorporateSubscriptionPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Corporate subscription"
        description="Manage fleet capacity, team seats and billing."
      />
      <SubscriptionManager userId={user?.id} audience="corporate" />
    </div>
  );
}
