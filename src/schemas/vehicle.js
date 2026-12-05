import { z } from "zod";

export const vehicleSchema = z.object({
  registrationNumber: z
    .string()
    .min(3, "Enter the vehicle registration number")
    .regex(/^[A-Za-z0-9-\s]+$/, "Use letters, numbers and hyphens only"),
  type: z.enum(["Private", "Commercial"]),
  category: z.string().min(1, "Select a vehicle category"),
  make: z.string().min(2, "Enter the vehicle make"),
  model: z.string().min(1, "Enter the vehicle model"),
  year: z
    .coerce
    .number({ invalid_type_error: "Enter a valid year" })
    .min(1980, "Year must be 1980 or later")
    .max(new Date().getFullYear() + 1, "Year cannot be in the future"),
  colour: z.string().min(2, "Enter the vehicle colour"),
  vin: z
    .string()
    .min(6, "Enter the VIN / chassis number")
    .max(24, "VIN looks too long"),
  ownershipType: z.string().min(1, "Select an ownership type"),
});

export const correctionSchema = z.object({
  field: z.string().min(1, "Select the field to correct"),
  requestedValue: z.string().min(1, "Enter the corrected value"),
  reason: z.string().min(10, "Provide a brief reason (at least 10 characters)"),
});

export const quickVehicleSchema = z.object({
  registrationNumber: z
    .string()
    .min(3, "Enter the vehicle registration number")
    .regex(/^[A-Za-z0-9-\s]+$/, "Use letters, numbers and hyphens only"),
  make: z.string().min(2, "Enter the vehicle make"),
  model: z.string().min(1, "Enter the vehicle model"),
});
