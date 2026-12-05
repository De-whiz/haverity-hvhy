import { useAuthStore } from "@/store/authStore";
import { useUserData } from "@/hooks/useUserData";
import { VehicleRegistrationWizard } from "@/components/vehicles/VehicleRegistrationWizard";

export default function UserVehicleRegisterPage() {
  const user = useAuthStore((state) => state.user);
  const { vehicles, subscription, plan } = useUserData(user?.id);
  return (
    <VehicleRegistrationWizard
      ownerId={user?.id}
      basePath="/dashboard/vehicles"
      documentBasePath="/dashboard/documents"
      subscriptionActive={subscription?.status === "active"}
      planLimit={plan?.vehicleLimit}
      currentCount={vehicles.length}
    />
  );
}
