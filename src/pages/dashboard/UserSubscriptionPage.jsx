import { PageHeader } from "@/components/common/PageHeader";
import { SubscriptionManager } from "@/components/subscriptions/SubscriptionManager";
import { useAuthStore } from "@/store/authStore";

export default function UserSubscriptionPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription"
        description="Manage your plan, billing cycle and premium access."
      />
      <SubscriptionManager userId={user?.id} audience="individual" />
    </div>
  );
}
