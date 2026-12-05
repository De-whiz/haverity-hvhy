import { z } from "zod";

export const profileSchema = z.object({
  fullName: z.string().min(2, "Enter your full name"),
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  phone: z.string().min(7, "Enter a valid phone number"),
});

export const companySchema = z.object({
  companyName: z.string().min(2, "Enter the company name"),
  companyRegNumber: z.string().min(3, "Enter the registration number"),
  businessEmail: z.string().email("Enter a valid business email"),
  businessPhone: z.string().min(7, "Enter a valid phone number"),
});

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const notificationPrefsSchema = z.object({
  email: z.boolean(),
  sms: z.boolean(),
  inApp: z.boolean(),
  whatsapp: z.boolean(),
  intervals: z.array(z.number()),
});
