import { useParams } from "react-router-dom";
import { DocumentDetail } from "@/components/documents/DocumentDetail";

export default function CorporateDocumentDetailPage() {
  const { id } = useParams();
  return (
    <DocumentDetail
      documentId={id}
      basePath="/corporate/documents"
      vehicleBasePath="/corporate/fleet"
    />
  );
}
