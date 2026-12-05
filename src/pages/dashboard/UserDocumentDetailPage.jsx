import { useParams } from "react-router-dom";
import { DocumentDetail } from "@/components/documents/DocumentDetail";

export default function UserDocumentDetailPage() {
  const { id } = useParams();
  return (
    <DocumentDetail
      documentId={id}
      basePath="/dashboard/documents"
      vehicleBasePath="/dashboard/vehicles"
    />
  );
}
