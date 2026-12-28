"use server";
import { z } from "zod";
import type { FormState } from "@/lib/types";
import { run } from "@/server/action";
import { backend } from "@/server/backend";

const channel = z.enum(["email", "mobile"]);
const scan = z.file("Choose a file").min(1, "Choose a file").max(4 * 1024 * 1024, "Files must be 4 MB or smaller")
  .refine((f) => /\.(jpe?g|png|pdf)$/i.test(f.name), "Only jpg, png or pdf");

export async function sendCode(_: FormState, f: FormData) { return run(z.object({ channel }), f, (u, d) => backend().sendCode(u.id, d.channel)); }
export async function confirmCode(_: FormState, f: FormData) {
  return run(z.object({ channel, code: z.string().regex(/^\d{6}$/, "Enter the 6 digit code") }), f, (u, d) => backend().confirmCode(u.id, d.channel, d.code));
}
export async function submitKyc(_: FormState, f: FormData) {
  const schema = z.object({
    fullName: z.string().trim().min(3, "At least 3 characters").max(100),
    nid: z.string().trim().regex(/^(\d{10}|\d{13}|\d{17})$/, "A NID has 10, 13 or 17 digits"),
    front: scan, back: scan,
  });
  // The demo keeps neither the number nor the files: only the name and the last four digits.
  return run(schema, f, (u, d) => backend().submitKyc(u.id, d.fullName, d.nid.slice(-4)));
}
