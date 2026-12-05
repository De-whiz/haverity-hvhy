import { addDays } from "date-fns";

const iso = (d) => d.toISOString();

export const PAYMENTS = [
  { id: "p-001", userId: "u-individual", reference: "HVHY-PAY-8841201", planId: "individual-professional", amount: 7500, billing: "monthly", status: "successful", paidAt: iso(addDays(new Date(), -12)), channel: "Paystack" },
  { id: "p-002", userId: "u-individual", reference: "HVHY-PAY-8841102", planId: "individual-professional", amount: 7500, billing: "monthly", status: "successful", paidAt: iso(addDays(new Date(), -42)), channel: "Paystack" },
  { id: "p-003", userId: "u-individual", reference: "HVHY-PAY-8840903", planId: "individual-professional", amount: 7500, billing: "monthly", status: "successful", paidAt: iso(addDays(new Date(), -72)), channel: "Paystack" },
  { id: "p-004", userId: "u-corporate", reference: "HVHY-PAY-7710045", planId: "corporate-business", amount: 250000, billing: "annual", status: "successful", paidAt: iso(addDays(new Date(), -155)), channel: "Flutterwave" },
  { id: "p-005", userId: "u-corporate", reference: "HVHY-PAY-7710046", planId: "corporate-business", amount: 250000, billing: "annual", status: "pending", paidAt: iso(addDays(new Date(), -1)), channel: "Flutterwave" },
  { id: "p-006", userId: "u-ind-2", reference: "HVHY-PAY-6620011", planId: "individual-starter", amount: 2500, billing: "monthly", status: "successful", paidAt: iso(addDays(new Date(), -20)), channel: "Paystack" },
  { id: "p-007", userId: "u-ind-3", reference: "HVHY-PAY-5530021", planId: "individual-starter", amount: 2500, billing: "monthly", status: "failed", paidAt: iso(addDays(new Date(), -5)), channel: "Paystack" },
  { id: "p-008", userId: "u-corp-2", reference: "HVHY-PAY-4420088", planId: "corporate-enterprise", amount: 600000, billing: "annual", status: "successful", paidAt: iso(addDays(new Date(), -90)), channel: "Flutterwave" },
  { id: "p-009", userId: "u-ind-2", reference: "HVHY-PAY-6620012", planId: "individual-starter", amount: 2500, billing: "monthly", status: "successful", paidAt: iso(addDays(new Date(), -50)), channel: "Paystack" },
  { id: "p-010", userId: "u-corp-3", reference: "HVHY-PAY-3310077", planId: "corporate-business", amount: 25000, billing: "monthly", status: "failed", paidAt: iso(addDays(new Date(), -40)), channel: "Flutterwave" },
];

export function generatePaymentId() {
  return `p-${Math.random().toString(36).slice(2, 8)}`;
}

export function generatePaymentReference() {
  return `HVHY-PAY-${Math.floor(1000000 + Math.random() * 8999999)}`;
}
