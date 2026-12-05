import { PageHeader } from "@/components/common/PageHeader";
import { BillingHistory } from "@/components/billing/BillingHistory";
import { useAuthStore } from "@/store/authStore";

export default function UserBillingPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing history"
        description="Review payments and receipts for your subscription."
      />
      <BillingHistory userId={user?.id} />
    </div>
  );
}
