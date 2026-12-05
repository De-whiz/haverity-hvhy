import { z } from "zod";

const phoneRegex = /^[+()\d\s-]{7,20}$/;

export const loginSchema = z.object({
  email: z.string().min(1, "Email address is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    fullName: z.string().min(2, "Enter your full name"),
    email: z.string().min(1, "Email address is required").email("Enter a valid email address"),
    phone: z.string().regex(phoneRegex, "Enter a valid phone number"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[a-z]/, "Include at least one lowercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string().min(1, "Confirm your password"),
    accountType: z.enum(["individual", "corporate"]),
    companyName: z.string().optional(),
    companyRegNumber: z.string().optional(),
    businessEmail: z.string().optional(),
    businessPhone: z.string().optional(),
    terms: z.literal(true, {
      errorMap: () => ({ message: "You must accept the terms and conditions" }),
    }),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }
    if (data.accountType === "corporate") {
      if (!data.companyName || data.companyName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["companyName"],
          message: "Company name is required",
        });
      }
      if (!data.companyRegNumber || data.companyRegNumber.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["companyRegNumber"],
          message: "Company registration number is required",
        });
      }
      if (!data.businessEmail || !z.string().email().safeParse(data.businessEmail).success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["businessEmail"],
          message: "Enter a valid business email",
        });
      }
      if (!data.businessPhone || !phoneRegex.test(data.businessPhone)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["businessPhone"],
          message: "Enter a valid business phone number",
        });
      }
    }
  });

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Email address is required").email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const accountTypeSchema = z.object({
  accountType: z.enum(["individual", "corporate"]),
});
