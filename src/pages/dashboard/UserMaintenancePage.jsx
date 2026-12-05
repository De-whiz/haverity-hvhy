import { MaintenanceManager } from "@/components/maintenance/MaintenanceManager";
import { PageHeader } from "@/components/common/PageHeader";
import { useAuthStore } from "@/store/authStore";

export default function UserMaintenancePage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Maintenance"
        description="Track servicing, tyres, brakes and other vehicle upkeep reminders."
      />
      <MaintenanceManager ownerId={user?.id} />
    </div>
  );
}
