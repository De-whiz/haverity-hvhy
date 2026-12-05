import { PageHeader } from "@/components/common/PageHeader";
import { DocumentsExplorer } from "@/components/documents/DocumentsExplorer";
import { useAuthStore } from "@/store/authStore";
import { useUserData } from "@/hooks/useUserData";

export default function UserDocumentsPage() {
  const user = useAuthStore((state) => state.user);
  const { subscription } = useUserData(user?.id);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        description="Search, review and renew every vehicle document in one place."
      />
      <DocumentsExplorer
        ownerId={user?.id}
        basePath="/dashboard/documents"
        subscriptionActive={subscription?.status === "active"}
      />
    </div>
  );
}
