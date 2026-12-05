import { PageHeader } from "@/components/common/PageHeader";
import { EmployeesManager } from "@/components/corporate/EmployeesManager";
import { useAuthStore } from "@/store/authStore";

export default function CorporateEmployeesPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Employees"
        description="Manage who can access and act on your company fleet."
      />
      <EmployeesManager ownerId={user?.id} />
    </div>
  );
}
