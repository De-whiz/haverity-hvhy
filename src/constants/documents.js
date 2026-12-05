export const DOCUMENT_CATEGORIES = [
  {
    key: "roadworthiness",
    label: "Roadworthiness Certificate",
    shortLabel: "Roadworthiness",
    description: "Certifies that the vehicle is mechanically fit for the road.",
    configuredValidity: true,
  },
  {
    key: "insurance",
    label: "Vehicle Insurance",
    shortLabel: "Insurance",
    description: "Third-party or comprehensive insurance cover for the vehicle.",
    configuredValidity: false,
  },
  {
    key: "licence",
    label: "Vehicle Licence",
    shortLabel: "Vehicle Licence",
    description: "Annual vehicle licence and registration permit.",
    configuredValidity: false,
  },
  {
    key: "hackney",
    label: "Hackney Permit",
    shortLabel: "Hackney Permit",
    description: "Permit required for commercial passenger vehicles.",
    configuredValidity: false,
  },
  {
    key: "tinted",
    label: "Tinted Glass Permit",
    shortLabel: "Tinted Glass",
    description: "Authorization for tinted vehicle glass.",
    configuredValidity: false,
  },
  {
    key: "ecmr",
    label: "Electronic CMR (e-CMR)",
    shortLabel: "e-CMR",
    description: "Electronic certificate of motor vehicle registration.",
    configuredValidity: false,
  },
  {
    key: "drivers-licence",
    label: "Driver's Licence",
    shortLabel: "Driver's Licence",
    description: "Driver licence associated with the vehicle operator.",
    configuredValidity: false,
  },
];

export const DOCUMENT_CATEGORY_MAP = DOCUMENT_CATEGORIES.reduce((acc, item) => {
  acc[item.key] = item;
  return acc;
}, {});

export const VERIFICATION_STATUSES = {
  verified: { label: "Verified", tone: "success" },
  pending: { label: "Pending Verification", tone: "warning" },
  rejected: { label: "Rejected", tone: "danger" },
  "correction-requested": { label: "Correction Requested", tone: "warning" },
};

/**
 * Configurable validity rules in months.
 * Only roadworthiness has a configured default. Other categories remain
 * unset until an administrator configures them.
 */
export const DEFAULT_DOCUMENT_RULES = {
  roadworthiness: {
    Private: 12,
    Commercial: 6,
  },
};

export const VEHICLE_TYPES = ["Private", "Commercial"];

export const VEHICLE_CATEGORIES = [
  "Car",
  "SUV",
  "Van",
  "Bus",
  "Truck",
  "Pickup",
  "Motorcycle",
  "Tricycle",
];

export const OWNERSHIP_TYPES = ["Owned", "Financed", "Leased", "Company"];

export const DOCUMENT_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
];

export const DOCUMENT_FILE_ACCEPT = ".pdf,.jpg,.jpeg,.png";
