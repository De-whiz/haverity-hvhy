import { useParams } from "react-router-dom";
import { VehicleDetail } from "@/components/vehicles/VehicleDetail";

export default function CorporateVehicleDetailPage() {
  const { id } = useParams();
  return (
    <VehicleDetail
      vehicleId={id}
      basePath="/corporate/fleet"
      documentBasePath="/corporate/documents"
      expiryPath="/corporate/expiry-calendar"
    />
  );
}
