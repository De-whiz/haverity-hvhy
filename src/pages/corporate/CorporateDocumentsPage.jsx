import { PageHeader } from "@/components/common/PageHeader";
import { DocumentsExplorer } from "@/components/documents/DocumentsExplorer";
import { useAuthStore } from "@/store/authStore";
import { useUserData } from "@/hooks/useUserData";

export default function CorporateDocumentsPage() {
  const user = useAuthStore((state) => state.user);
  const { subscription } = useUserData(user?.id);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Fleet documents"
        description="Search, review and renew documents across the entire fleet."
      />
      <DocumentsExplorer
        ownerId={user?.id}
        basePath="/corporate/documents"
        subscriptionActive={subscription?.status === "active"}
      />
    </div>
  );
}
