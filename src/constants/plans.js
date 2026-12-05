/**
 * Configurable subscription plan catalog. Prices are in Nigerian Naira and can
 * be changed here (or later fetched from the backend).
 */
export const PLAN_CATALOG = [
  {
    id: "individual-starter",
    name: "Starter",
    audience: "individual",
    monthlyPrice: 2500,
    annualPrice: 25000,
    vehicleLimit: 2,
    documentLimit: 20,
    userLimit: 1,
    highlighted: false,
    description: "For individual owners keeping a small number of vehicles compliant.",
    features: [
      "Up to 2 vehicles",
      "Up to 20 stored documents",
      "Document expiry monitoring",
      "30, 14, 7 and 3-day reminders",
      "QR document scanning",
      "Email and in-app notifications",
    ],
  },
  {
    id: "individual-professional",
    name: "Professional",
    audience: "individual",
    monthlyPrice: 7500,
    annualPrice: 75000,
    vehicleLimit: 10,
    documentLimit: 200,
    userLimit: 1,
    highlighted: true,
    description: "For owners and small operators managing several vehicles.",
    features: [
      "Up to 10 vehicles",
      "Up to 200 stored documents",
      "Advanced expiry calendar",
      "Priority reminder scheduling",
      "Maintenance reminders",
      "Email, SMS and in-app notifications",
    ],
  },
  {
    id: "corporate-business",
    name: "Business",
    audience: "corporate",
    monthlyPrice: 25000,
    annualPrice: 250000,
    vehicleLimit: 50,
    documentLimit: 1000,
    userLimit: 5,
    highlighted: false,
    description: "For growing fleets that need shared visibility across a team.",
    features: [
      "Up to 50 fleet vehicles",
      "Up to 1,000 stored documents",
      "Up to 5 team members",
      "Fleet document overview",
      "Employee access management",
      "Email, SMS and in-app notifications",
    ],
  },
  {
    id: "corporate-enterprise",
    name: "Enterprise",
    audience: "corporate",
    monthlyPrice: 60000,
    annualPrice: 600000,
    vehicleLimit: 250,
    documentLimit: 10000,
    userLimit: 25,
    highlighted: true,
    description: "For large fleets with dedicated compliance workflows.",
    features: [
      "Up to 250 fleet vehicles",
      "Up to 10,000 stored documents",
      "Up to 25 team members",
      "Priority onboarding support",
      "Custom document validity rules",
      "Comprehensive reporting",
    ],
  },
];

export const PLAN_MAP = PLAN_CATALOG.reduce((acc, plan) => {
  acc[plan.id] = plan;
  return acc;
}, {});

export const BILLING_CYCLES = {
  monthly: { label: "Monthly", suffix: "/month" },
  annual: { label: "Annual", suffix: "/year" },
};

export function getPlan(planId) {
  return PLAN_MAP[planId] || null;
}

export function planPrice(plan, billing = "monthly") {
  if (!plan) return 0;
  return billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
}

export function getPlansForAudience(audience) {
  return PLAN_CATALOG.filter((plan) => plan.audience === audience);
}
