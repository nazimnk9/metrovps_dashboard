"use server";
import { z } from "zod";
import { EXTENSIONS } from "@/lib/catalog";
import type { FormState } from "@/lib/types";
import { run } from "@/server/action";
import { backend } from "@/server/backend";

const domainName = z.string().trim().toLowerCase().max(100)
  .refine((v) => EXTENSIONS.some((e) => v.endsWith(e) && /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(v.slice(0, -e.length))), "Invalid .bd domain");

const TYPES = /\.(jpe?g|png|gif|webp|pdf|docx?)$/i;
const document = z.file("Upload the required document").min(1, "Upload the required document").max(5 * 1024 * 1024, "File must be 5 MB or smaller")
  .refine((f) => TYPES.test(f.name), "Use an image, PDF, DOC or DOCX file");

// The mock validates the file and discards it. A real adapter must scan and store it safely.
export async function registerDomain(_: FormState, form: FormData) {
  return run(z.object({ domain: domainName, document }), form, (u, d) => backend().registerDomain(u.id, d.domain));
}
