import { useAuthStore } from "@/store/authStore";
import { useUserData } from "@/hooks/useUserData";
import { VehicleRegistrationWizard } from "@/components/vehicles/VehicleRegistrationWizard";

export default function CorporateVehicleRegisterPage() {
  const user = useAuthStore((state) => state.user);
  const { vehicles, subscription, plan } = useUserData(user?.id);
  return (
    <VehicleRegistrationWizard
      ownerId={user?.id}
      basePath="/corporate/fleet"
      documentBasePath="/corporate/documents"
      subscriptionActive={subscription?.status === "active"}
      planLimit={plan?.vehicleLimit}
      currentCount={vehicles.length}
    />
  );
}
