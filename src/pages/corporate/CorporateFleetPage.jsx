import { PageHeader } from "@/components/common/PageHeader";
import { VehicleExplorer } from "@/components/vehicles/VehicleExplorer";
import { useAuthStore } from "@/store/authStore";

export default function CorporateFleetPage() {
  const user = useAuthStore((state) => state.user);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Fleet vehicles"
        description="Register and monitor every vehicle across your company fleet."
      />
      <VehicleExplorer
        ownerId={user?.id}
        basePath="/corporate/fleet"
        documentBasePath="/corporate/documents"
      />
    </div>
  );
}
