import { addDays } from "date-fns";
import { DOCUMENT_CATEGORY_MAP } from "@/constants/documents";

const iso = (d) => d.toISOString();

const SPECS = [
  // Adaeze - Toyota Corolla (v-001)
  { id: "d-001", vehicleId: "v-001", ownerId: "u-individual", category: "roadworthiness", number: "RW-LSD482-2026", expireIn: 5, verify: "verified", issueAgo: 360 },
  { id: "d-002", vehicleId: "v-001", ownerId: "u-individual", category: "insurance", number: "INS-2025-88421", expireIn: -12, verify: "verified", issueAgo: 377 },
  { id: "d-003", vehicleId: "v-001", ownerId: "u-individual", category: "licence", number: "LIC-LSD482-01", expireIn: 122, verify: "verified", issueAgo: 243 },
  { id: "d-004", vehicleId: "v-001", ownerId: "u-individual", category: "drivers-licence", number: "DLG-2023-77120", expireIn: 210, verify: "verified", issueAgo: 155 },

  // Adaeze - Honda CR-V (v-002)
  { id: "d-005", vehicleId: "v-002", ownerId: "u-individual", category: "roadworthiness", number: "RW-ABC119-2026", expireIn: 63, verify: "verified", issueAgo: 302 },
  { id: "d-006", vehicleId: "v-002", ownerId: "u-individual", category: "insurance", number: "INS-2025-99017", expireIn: 21, verify: "verified", issueAgo: 344 },
  { id: "d-007", vehicleId: "v-002", ownerId: "u-individual", category: "tinted", number: "TNT-ABC119-44", expireIn: 300, verify: "pending", issueAgo: 65 },

  // Adaeze - Mercedes Sprinter (v-003)
  { id: "d-008", vehicleId: "v-003", ownerId: "u-individual", category: "roadworthiness", number: "RW-KJA770-2026", expireIn: 2, verify: "verified", issueAgo: 180 },
  { id: "d-009", vehicleId: "v-003", ownerId: "u-individual", category: "hackney", number: "HCK-KJA770-09", expireIn: -3, verify: "verified", issueAgo: 186 },
  { id: "d-010", vehicleId: "v-003", ownerId: "u-individual", category: "insurance", number: "INS-2025-44210", expireIn: 92, verify: "verified", issueAgo: 273 },
  { id: "d-011", vehicleId: "v-003", ownerId: "u-individual", category: "ecmr", number: "ECM-KJA770-12", expireIn: 45, verify: "pending", issueAgo: 320 },

  // Northbridge - Toyota Hiace (v-004)
  { id: "d-012", vehicleId: "v-004", ownerId: "u-corporate", category: "roadworthiness", number: "RW-NBL301-2026", expireIn: 13, verify: "verified", issueAgo: 167 },
  { id: "d-013", vehicleId: "v-004", ownerId: "u-corporate", category: "insurance", number: "INS-CORP-71002", expireIn: 6, verify: "verified", issueAgo: 359 },
  { id: "d-014", vehicleId: "v-004", ownerId: "u-corporate", category: "licence", number: "LIC-NBL301-01", expireIn: -20, verify: "verified", issueAgo: 385 },
  { id: "d-015", vehicleId: "v-004", ownerId: "u-corporate", category: "hackney", number: "HCK-NBL301-02", expireIn: 100, verify: "verified", issueAgo: 265 },

  // Northbridge - Ford Transit (v-005)
  { id: "d-016", vehicleId: "v-005", ownerId: "u-corporate", category: "roadworthiness", number: "RW-NBL302-2026", expireIn: 205, verify: "verified", issueAgo: 160 },
  { id: "d-017", vehicleId: "v-005", ownerId: "u-corporate", category: "insurance", number: "INS-CORP-71003", expireIn: 150, verify: "verified", issueAgo: 215 },
  { id: "d-018", vehicleId: "v-005", ownerId: "u-corporate", category: "ecmr", number: "ECM-NBL302-07", expireIn: 28, verify: "pending", issueAgo: 337 },

  // Northbridge - Mack Truck (v-006)
  { id: "d-019", vehicleId: "v-006", ownerId: "u-corporate", category: "roadworthiness", number: "RW-NBL303-2026", expireIn: -40, verify: "verified", issueAgo: 220 },
  { id: "d-020", vehicleId: "v-006", ownerId: "u-corporate", category: "insurance", number: "INS-CORP-71004", expireIn: 9, verify: "verified", issueAgo: 356 },
  { id: "d-021", vehicleId: "v-006", ownerId: "u-corporate", category: "licence", number: "LIC-NBL303-01", expireIn: 80, verify: "verified", issueAgo: 285 },

  // Northbridge - Toyota Camry (v-007)
  { id: "d-022", vehicleId: "v-007", ownerId: "u-corporate", category: "roadworthiness", number: "RW-NBL304-2026", expireIn: 88, verify: "verified", issueAgo: 277 },
  { id: "d-023", vehicleId: "v-007", ownerId: "u-corporate", category: "insurance", number: "INS-CORP-71005", expireIn: 190, verify: "verified", issueAgo: 175 },
  { id: "d-024", vehicleId: "v-007", ownerId: "u-corporate", category: "licence", number: "LIC-NBL304-01", expireIn: 140, verify: "verified", issueAgo: 225 },

  // Northbridge - Innoson Giga (v-008)
  { id: "d-025", vehicleId: "v-008", ownerId: "u-corporate", category: "roadworthiness", number: "RW-NBL305-2026", expireIn: 17, verify: "correction-requested", issueAgo: 163 },
  { id: "d-026", vehicleId: "v-008", ownerId: "u-corporate", category: "insurance", number: "INS-CORP-71006", expireIn: 55, verify: "pending", issueAgo: 310 },
  { id: "d-027", vehicleId: "v-008", ownerId: "u-corporate", category: "ecmr", number: "ECM-NBL305-02", expireIn: 120, verify: "rejected", issueAgo: 245 },

  // Samuel (v-009, v-010)
  { id: "d-028", vehicleId: "v-009", ownerId: "u-ind-2", category: "roadworthiness", number: "RW-EKY552-2026", expireIn: 3, verify: "verified", issueAgo: 180 },
  { id: "d-029", vehicleId: "v-009", ownerId: "u-ind-2", category: "insurance", number: "INS-2025-55120", expireIn: 76, verify: "verified", issueAgo: 289 },
  { id: "d-030", vehicleId: "v-010", ownerId: "u-ind-2", category: "roadworthiness", number: "RW-EKY553-2026", expireIn: 160, verify: "verified", issueAgo: 205 },
  { id: "d-031", vehicleId: "v-010", ownerId: "u-ind-2", category: "insurance", number: "INS-2025-55121", expireIn: -6, verify: "verified", issueAgo: 371 },

  // Grace (v-011)
  { id: "d-032", vehicleId: "v-011", ownerId: "u-ind-3", category: "roadworthiness", number: "RW-FKJ881-2026", expireIn: -55, verify: "verified", issueAgo: 235 },
  { id: "d-033", vehicleId: "v-011", ownerId: "u-ind-3", category: "insurance", number: "INS-2025-77120", expireIn: 30, verify: "verified", issueAgo: 335 },
  { id: "d-034", vehicleId: "v-011", ownerId: "u-ind-3", category: "licence", number: "LIC-FKJ881-01", expireIn: -2, verify: "pending", issueAgo: 367 },

  // Zenith (v-012, v-013)
  { id: "d-035", vehicleId: "v-012", ownerId: "u-corp-2", category: "roadworthiness", number: "RW-ZFL410-2026", expireIn: 240, verify: "verified", issueAgo: 125 },
  { id: "d-036", vehicleId: "v-012", ownerId: "u-corp-2", category: "insurance", number: "INS-ZEN-31001", expireIn: 180, verify: "verified", issueAgo: 185 },
  { id: "d-037", vehicleId: "v-013", ownerId: "u-corp-2", category: "roadworthiness", number: "RW-ZFL411-2026", expireIn: 7, verify: "verified", issueAgo: 173 },
  { id: "d-038", vehicleId: "v-013", ownerId: "u-corp-2", category: "insurance", number: "INS-ZEN-31002", expireIn: 66, verify: "verified", issueAgo: 299 },

  // Lagos Metro (v-014, v-015, v-016)
  { id: "d-039", vehicleId: "v-014", ownerId: "u-corp-3", category: "insurance", number: "INS-LMT-9001", expireIn: -15, verify: "verified", issueAgo: 380 },
  { id: "d-040", vehicleId: "v-014", ownerId: "u-corp-3", category: "roadworthiness", number: "RW-LMT200-2026", expireIn: 40, verify: "verified", issueAgo: 320 },
  { id: "d-041", vehicleId: "v-015", ownerId: "u-corp-3", category: "roadworthiness", number: "RW-LMT201-2026", expireIn: 14, verify: "verified", issueAgo: 166 },
  { id: "d-042", vehicleId: "v-015", ownerId: "u-corp-3", category: "insurance", number: "INS-LMT-9002", expireIn: 75, verify: "verified", issueAgo: 290 },
  { id: "d-043", vehicleId: "v-016", ownerId: "u-corp-3", category: "roadworthiness", number: "RW-LMT202-2026", expireIn: 175, verify: "verified", issueAgo: 190 },
  { id: "d-044", vehicleId: "v-016", ownerId: "u-corp-3", category: "insurance", number: "INS-LMT-9003", expireIn: 110, verify: "verified", issueAgo: 255 },
];

function buildFileName(spec, category) {
  const reg = spec.id.replace("d-", "");
  const ext = category.key === "ecmr" ? "pdf" : "pdf";
  return `${category.key}-${reg}.${ext}`;
}

export const DOCUMENTS = SPECS.map((spec) => {
  const category = DOCUMENT_CATEGORY_MAP[spec.category];
  const expirationDate = addDays(new Date(), spec.expireIn);
  const issueDate = addDays(new Date(), -spec.issueAgo);
  const fileName = buildFileName(spec, category);
  return {
    id: spec.id,
    vehicleId: spec.vehicleId,
    ownerId: spec.ownerId,
    name: category.label,
    number: spec.number,
    category: spec.category,
    issueDate: iso(issueDate),
    expirationDate: iso(expirationDate),
    verificationStatus: spec.verify,
    fileName,
    fileType: "application/pdf",
    fileSize: 180000 + (Number(spec.id.replace(/\D/g, "")) % 9) * 42000,
    uploadedAt: iso(issueDate),
    versions: [
      {
        id: `${spec.id}-v1`,
        issueDate: iso(addDays(issueDate, -365)),
        expirationDate: iso(addDays(expirationDate, -365)),
        fileName: fileName.replace(".pdf", "-previous.pdf"),
        uploadedAt: iso(addDays(issueDate, -365)),
        note: "Initial record",
      },
    ],
  };
});

export const DOCUMENT_MAP = DOCUMENTS.reduce((acc, document) => {
  acc[document.id] = document;
  return acc;
}, {});

export function generateDocumentId() {
  return `d-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}
