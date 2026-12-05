import { PageHeader } from "@/components/common/PageHeader";
import { VehicleExplorer } from "@/components/vehicles/VehicleExplorer";
import { useAuthStore } from "@/store/authStore";

export default function UserVehiclesPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="My vehicles"
        description="Register vehicles and monitor the documents attached to each one."
      />
      <VehicleExplorer
        ownerId={user?.id}
        basePath="/dashboard/vehicles"
        documentBasePath="/dashboard/documents"
      />
    </div>
  );
}
