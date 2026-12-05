import { useParams } from "react-router-dom";
import { VehicleDetail } from "@/components/vehicles/VehicleDetail";

export default function UserVehicleDetailPage() {
  const { id } = useParams();
  return (
    <VehicleDetail
      vehicleId={id}
      basePath="/dashboard/vehicles"
      documentBasePath="/dashboard/documents"
      expiryPath="/dashboard/expiry-calendar"
      maintenancePath="/dashboard/maintenance"
    />
  );
}
