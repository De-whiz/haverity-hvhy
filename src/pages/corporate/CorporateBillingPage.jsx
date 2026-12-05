import { PageHeader } from "@/components/common/PageHeader";
import { BillingHistory } from "@/components/billing/BillingHistory";
import { useAuthStore } from "@/store/authStore";

export default function CorporateBillingPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing"
        description="Review fleet subscription payments and receipts."
      />
      <BillingHistory userId={user?.id} />
    </div>
  );
}
