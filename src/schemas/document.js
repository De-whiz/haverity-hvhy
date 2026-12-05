import { z } from "zod";
import { isBefore, isEqual, parseISO } from "date-fns";

const dateString = z.string().min(1, "Select a date");

export const documentSchema = z
  .object({
    vehicleId: z.string().min(1, "Select a vehicle"),
    category: z.string().min(1, "Select a document category"),
    number: z.string().min(3, "Enter the document number"),
    issueDate: dateString,
    expirationDate: dateString,
  })
  .refine(
    (data) => {
      const issue = parseISO(data.issueDate);
      const expiry = parseISO(data.expirationDate);
      return isBefore(issue, expiry) || isEqual(issue, expiry);
    },
    { path: ["expirationDate"], message: "Expiration date must be after the issue date" }
  )
  .refine(
    (data) => {
      const issue = parseISO(data.issueDate);
      return !isBefore(new Date(), issue);
    },
    { path: ["issueDate"], message: "Issue date cannot be in the future" }
  );

export const renewalSchema = z
  .object({
    number: z.string().min(3, "Enter the document number"),
    issueDate: dateString,
    expirationDate: dateString,
  })
  .refine(
    (data) => {
      const issue = parseISO(data.issueDate);
      const expiry = parseISO(data.expirationDate);
      return isBefore(issue, expiry) || isEqual(issue, expiry);
    },
    { path: ["expirationDate"], message: "Expiration date must be after the issue date" }
  );

export const maintenanceSchema = z.object({
  vehicleId: z.string().min(1, "Select a vehicle"),
  type: z.string().min(1, "Select a maintenance type"),
  title: z.string().min(3, "Enter a title"),
  dueDate: z.string().min(1, "Select a due date"),
  mileage: z.coerce.number().min(0, "Mileage cannot be negative").optional().or(z.literal("")),
  notes: z.string().optional(),
});

export const employeeSchema = z.object({
  name: z.string().min(2, "Enter the employee name"),
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  role: z.enum(["Admin", "Fleet Manager", "Viewer"]),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Enter your name"),
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  phone: z.string().optional(),
  subject: z.string().min(3, "Enter a subject"),
  message: z.string().min(10, "Enter a message of at least 10 characters"),
});
