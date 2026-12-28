"use server";
import { z } from "zod";
import type { FormState } from "@/lib/types";
import { run } from "@/server/action";
import { backend } from "@/server/backend";

const text = z.string().trim().max(120);
const emails = z.string().trim().max(500).refine((v) => !v || v.split(",").every((e) => z.email().safeParse(e.trim()).success), "Enter valid email addresses");

export async function saveGeneral(_: FormState, form: FormData) {
  return run(z.object({ company: text, billingEmail: emails, abuseEmail: z.union([z.literal(""), z.email("Enter a valid email")]) }), form, (u, d) => backend().updateProfile(u.id, d));
}
export async function saveInformation(_: FormState, form: FormData) {
  const mobile = z.string().trim().regex(/^\+?\d{10,15}$/, "Enter a valid mobile number");
  return run(z.object({ mobile, address: text, city: text, country: text }), form, (u, d) => backend().updateProfile(u.id, d));
}
export async function savePreferences(_: FormState, form: FormData) {
  const flag = z.literal("on").optional().transform((v) => v === "on");
  return run(z.object({ invoices: flag, renewals: flag, tickets: flag, offers: flag }), form, (u, d) => backend().updatePreferences(u.id, d));
}
