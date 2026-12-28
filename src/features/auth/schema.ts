import { z } from "zod";

export const newPassword = z.string().min(8, "At least 8 characters").max(200)
  .regex(/[A-Z]/, "Add an upper case letter")
  .regex(/[a-z]/, "Add a lower case letter")
  .regex(/\D/, "Cannot be entirely numeric");

export const loginSchema = z.object({
  code: z.union([z.literal(""), z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code from your app")]).optional(),
  email: z.email("Enter a valid email").max(320),
  password: z.string().min(1, "Enter your password").max(200),
  remember: z.literal("on").optional(),
});

// Same password rules as the current sign-up page.
export const registerSchema = z
  .object({
    name: z.string().trim().min(3, "Enter your full legal name").max(100),
    mobile: z.string().trim().regex(/^\+?[0-9]{10,15}$/, "Enter a valid mobile number"),
    email: z.email("Enter a valid email").max(320),
    password: newPassword,
    confirm: z.string(),
    agree: z.literal("on", { error: "You must accept the terms" }),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

export const emailSchema = z.object({ email: z.email("Enter a valid email").max(320) });

export const resetSchema = z
  .object({
    email: z.email("Enter a valid email").max(320),
    code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
    password: newPassword,
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });
